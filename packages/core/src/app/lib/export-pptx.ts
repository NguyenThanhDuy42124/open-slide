import type { PptxExportProgress } from '../components/pptx-progress-toast';

export type PptxExportHooks = {
  onProgress?: (p: PptxExportProgress) => void;
  onPluginMissing?: (info: { packageManager: string; command: string }) => void;
};

// rendering occupies [RENDERING_START, RENDERING_END) and interpolates by
// current / total so the progress bar advances per page instead of holding
// at the start value for the whole render phase.
const RENDERING_START = 10;
const RENDERING_END = 80;

function computePercent(phase: PptxExportProgress['phase'], current: number, total: number): number {
  switch (phase) {
    case 'loading':
      return 5;
    case 'measuring':
      return RENDERING_START;
    case 'rendering': {
      if (total <= 0) return RENDERING_START;
      const t = Math.min(1, Math.max(0, current / total));
      return RENDERING_START + (RENDERING_END - RENDERING_START) * t;
    }
    case 'building':
      return RENDERING_END;
    case 'postprocessing':
      return 92;
    case 'done':
      return 100;
    default:
      // Server emits an unrecognised phase string — keep the bar advancing
      // forward (not NaN) rather than freezing it at an undefined value.
      return RENDERING_END;
  }
}

export async function exportSlideAsPptx(slideId: string, hooks: PptxExportHooks): Promise<void> {
  const res = await fetch('/__os/api/export/pptx', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ slideId }),
  });

  const ct = res.headers.get('content-type') ?? '';
  if (ct.startsWith('application/json')) {
    const payload = await res.json();
    if (payload.status === 'plugin-missing') {
      hooks.onPluginMissing?.(payload);
      return;
    }
    throw new Error(`unexpected json: ${JSON.stringify(payload)}`);
  }
  if (!ct.startsWith('text/event-stream')) {
    throw new Error(`unexpected content-type: ${ct}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error('no response body');
  const decoder = new TextDecoder();
  let buf = '';
  let pptxBase64: string | null = null;

  // Anything inside this try MUST flow through the finally so the reader
  // is cancelled. Without that, an exception inside JSON.parse /
  // computePercent / the inner state machine leaves the underlying HTTP
  // connection open and pinned to the GC heap until the browser cleans
  // it up — observable as a hung backend on repeated failures.
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });

      while (true) {
        const idx = buf.indexOf('\n\n');
        if (idx < 0) break;
        const msg = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        const eventLine = msg.split('\n').find((l) => l.startsWith('event: '));
        const dataLine = msg.split('\n').find((l) => l.startsWith('data: '));
        if (!eventLine || !dataLine) continue;
        const ev = eventLine.slice('event: '.length);
        const data = dataLine.slice('data: '.length);
        if (ev === 'progress') {
          const payload = JSON.parse(data) as {
            phase: PptxExportProgress['phase'];
            current: number;
            total: number;
          };
          hooks.onProgress?.({
            phase: payload.phase,
            current: payload.current,
            total: payload.total,
            percent: computePercent(payload.phase, payload.current, payload.total),
          });
        } else if (ev === 'done') {
          pptxBase64 = data;
        } else if (ev === 'error') {
          throw new Error(`server error: ${data}`);
        }
      }
    }
  } finally {
    // cancel() returns a Promise; ignore failures (reader may already be
    // closed). The goal is to free the underlying connection promptly.
    void reader.cancel().catch(() => {});
  }

  if (!pptxBase64) throw new Error('stream ended without done event');

  const bytes = Uint8Array.from(atob(pptxBase64), (c) => c.charCodeAt(0));
  const blob = new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  });
  downloadBlob(blob, `${slideId}.pptx`);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
