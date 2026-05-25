import path from 'node:path';
import { normalizePath, type ViteDevServer } from 'vite';
import { SLIDE_ID_RE } from '../../editing/slide-ops.ts';
import { GLOBAL_SCOPE } from '../../files/assets.ts';
import type { ApiContext } from './context.ts';

// Surface folder-manifest and asset-tree mutations as HMR pings so the
// editor's panels can refresh without a full reload.
export function registerWatchers(server: ViteDevServer, ctx: ApiContext): void {
  const manifestPath = normalizePath(ctx.manifestPath);
  const globalAssetsRoot = normalizePath(ctx.globalAssetsRoot);
  const slidesRoot = normalizePath(ctx.slidesRoot);

  server.watcher.add(manifestPath);
  server.watcher.on('change', (p) => {
    if (normalizePath(p) === manifestPath) {
      server.ws.send({ type: 'custom', event: 'open-slide:files-changed' });
    }
  });

  server.watcher.add(globalAssetsRoot);
  const onAssetChange = (rawPath: string) => {
    const p = normalizePath(rawPath);
    if (p.startsWith(`${globalAssetsRoot}/`) || p === globalAssetsRoot) {
      server.ws.send({
        type: 'custom',
        event: 'open-slide:assets-changed',
        data: { slideId: GLOBAL_SCOPE },
      });
      return;
    }
    if (!p.startsWith(`${slidesRoot}/`)) return;
    const rel = p.slice(slidesRoot.length + 1);
    const parts = rel.split('/');
    if (parts.length < 3 || parts[1] !== 'assets') return;
    const slideId = parts[0];
    if (!SLIDE_ID_RE.test(slideId)) return;
    server.ws.send({
      type: 'custom',
      event: 'open-slide:assets-changed',
      data: { slideId },
    });
  };
  server.watcher.on('add', onAssetChange);
  server.watcher.on('change', onAssetChange);
  server.watcher.on('unlink', onAssetChange);
}
