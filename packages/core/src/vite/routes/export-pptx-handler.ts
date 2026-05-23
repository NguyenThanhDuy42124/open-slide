import type { ServerResponse } from 'node:http';
import path from 'node:path';
import { detectPackageManager, installCommand } from './pm-detect.ts';

export type PluginModule = {
  renderSlideToPptx: (opts: {
    slideDir: string;
    onProgress?: (e: { phase: string; current: number; total: number }) => void;
  }) => Promise<Buffer>;
};

export type HandleExportPptxOpts = {
  userCwd: string;
  body: { slideId?: unknown };
  loadPlugin: () => Promise<PluginModule>;
  res: ServerResponse;
};

const PLUGIN_NAME = '@helping-ai-workflow/slide-to-pptx';

// POSIX-safe single-quote wrap: any inner ' becomes '\''.
function shellQuote(s: string): string {
  return `'${s.replace(/'/g, "'\\''")}'`;
}

function isModuleNotFound(err: unknown): boolean {
  const code = (err as { code?: string } | null)?.code;
  return code === 'ERR_MODULE_NOT_FOUND' || code === 'MODULE_NOT_FOUND';
}

export async function handleExportPptx(opts: HandleExportPptxOpts): Promise<void> {
  const { userCwd, body, loadPlugin, res } = opts;

  const slideId = typeof body.slideId === 'string' ? body.slideId : '';
  if (!slideId) {
    res.statusCode = 400;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: 'missing slideId' }));
    return;
  }

  // slideId is user-controlled; reject any value that, once joined under
  // `<userCwd>/slides/`, escapes that directory. path.resolve normalises
  // away `..`/`.` segments, and the resulting path must remain a strict
  // descendant of slidesRoot — otherwise a request body like
  // `{"slideId":"../../etc/passwd"}` could direct the plugin at an
  // arbitrary directory on the dev's machine.
  const slidesRoot = path.resolve(userCwd, 'slides');
  const resolvedSlide = path.resolve(slidesRoot, slideId);
  const rel = path.relative(slidesRoot, resolvedSlide);
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel === '') {
    res.statusCode = 400;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: 'invalid slideId' }));
    return;
  }

  let mod: PluginModule;
  try {
    mod = await loadPlugin();
  } catch (err) {
    if (!isModuleNotFound(err)) {
      res.statusCode = 500;
      res.setHeader('content-type', 'application/json');
      res.end(
        JSON.stringify({
          error: 'plugin load failed',
          message: err instanceof Error ? err.message : String(err),
        }),
      );
      return;
    }
    const pm = detectPackageManager(userCwd);
    const installCmd = installCommand(pm, PLUGIN_NAME);
    res.statusCode = 200;
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify({
        status: 'plugin-missing',
        packageManager: pm.name,
        command: `cd ${shellQuote(userCwd)} && ${installCmd}`,
      }),
    );
    return;
  }

  const slideDir = resolvedSlide;
  res.statusCode = 200;
  res.setHeader('content-type', 'text/event-stream');
  res.setHeader('cache-control', 'no-cache');

  try {
    const buf = await mod.renderSlideToPptx({
      slideDir,
      onProgress: (p) => {
        res.write(`event: progress\ndata: ${JSON.stringify(p)}\n\n`);
      },
    });
    res.write(`event: done\ndata: ${buf.toString('base64')}\n\n`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.write(`event: error\ndata: ${JSON.stringify({ kind: 'unknown', message })}\n\n`);
  } finally {
    res.end();
  }
}
