import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ViteDevServer } from 'vite';
import { type ApiContext, readBody } from './context.ts';
import { handleExportPptx } from './export-pptx-handler.ts';

// POST /__os/api/export/pptx   { slideId }

const PLUGIN_NAME = '@helping-ai-workflow/slide-to-pptx';

// Resolve the plugin starting from the user's project, not from the location
// of this module. Matters when @open-slide/core is symlinked (pnpm workspaces
// or npm file: protocol) — Node's normal ESM resolution walks up from the
// symlink target, missing slide-to-pptx that lives in the consumer's tree.
function findPluginEntry(userCwd: string): string | null {
  let dir = userCwd;
  while (true) {
    const pkgDir = path.join(dir, 'node_modules', PLUGIN_NAME);
    const pkgJsonPath = path.join(pkgDir, 'package.json');
    if (fs.existsSync(pkgJsonPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
      const exp = pkg.exports?.['.'];
      let entry: string | undefined;
      if (typeof exp === 'string') entry = exp;
      else if (exp && typeof exp === 'object') {
        entry = exp.import ?? exp.default ?? exp.node;
      }
      entry = entry ?? pkg.module ?? pkg.main;
      if (entry) return path.resolve(pkgDir, entry);
      return null;
    }
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

async function loadPluginFromUserCwd(userCwd: string): Promise<unknown> {
  const entry = findPluginEntry(userCwd);
  if (!entry) {
    const err = new Error(`Cannot find package '${PLUGIN_NAME}' from ${userCwd}`);
    (err as { code?: string }).code = 'ERR_MODULE_NOT_FOUND';
    throw err;
  }
  return await import(pathToFileURL(entry).href);
}

export function registerExportPptxRoutes(server: ViteDevServer, ctx: ApiContext): void {
  server.middlewares.use('/__os/api/export/pptx', async (req, res, next) => {
    if ((req.method ?? 'GET') !== 'POST') return next();

    let body: { slideId?: unknown } = {};
    try {
      body = (await readBody(req)) as { slideId?: unknown };
    } catch {
      res.statusCode = 400;
      res.setHeader('content-type', 'application/json');
      return res.end(JSON.stringify({ error: 'invalid json body' }));
    }

    await handleExportPptx({
      userCwd: ctx.userCwd,
      body,
      loadPlugin: async () => (await loadPluginFromUserCwd(ctx.userCwd)) as any,
      res,
    });
  });
}
