import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// --- DIAGNOSTIC: pointer event + panel size overlay ---
// Toggle with Cmd+Shift+D (or Ctrl+Shift+D). Hidden by default.
const overlay = document.createElement('div');
overlay.id = '__debug_overlay';
overlay.style.cssText = `
  position: fixed; bottom: 8px; right: 8px; width: 420px; max-height: 260px;
  overflow: auto; background: rgba(0,0,0,0.9); color: #0f0; font: 11px/1.3 monospace;
  padding: 6px 8px; z-index: 999999; border: 1px solid #333; user-select: text;
  display: none;
`;

const header = document.createElement('div');
header.style.cssText = 'display:flex;gap:6px;margin-bottom:4px;pointer-events:auto;';

const copyBtn = document.createElement('button');
copyBtn.textContent = 'Copy';
copyBtn.style.cssText = 'font:11px monospace;padding:2px 8px;background:#094771;color:#fff;border:1px solid #3b82f6;cursor:pointer;';

const clearBtn = document.createElement('button');
clearBtn.textContent = 'Clear';
clearBtn.style.cssText = 'font:11px monospace;padding:2px 8px;background:#333;color:#ccc;border:1px solid #555;cursor:pointer;';

const dumpBtn = document.createElement('button');
dumpBtn.textContent = 'Dump Panels';
dumpBtn.style.cssText = 'font:11px monospace;padding:2px 8px;background:#333;color:#ccc;border:1px solid #555;cursor:pointer;';

const logArea = document.createElement('div');
logArea.style.cssText = 'white-space:pre-wrap;pointer-events:none;';

const liveArea = document.createElement('div');
liveArea.style.cssText = 'white-space:pre;pointer-events:none;border-bottom:1px solid #333;padding-bottom:4px;margin-bottom:4px;color:#ff0;';

header.append(copyBtn, clearBtn, dumpBtn);
overlay.append(header, liveArea, logArea);

const mount = () => document.body.appendChild(overlay);
if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

const log = (msg: string) => {
  const line = msg + '\n' + logArea.textContent;
  logArea.textContent = line.slice(0, 6000);
  console.log('[DBG]', msg);
};

copyBtn.onclick = async () => {
  const payload = (liveArea.textContent || '') + '\n\n' + (logArea.textContent || '');
  try {
    await navigator.clipboard.writeText(payload);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => (copyBtn.textContent = 'Copy'), 1000);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = payload;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    copyBtn.textContent = 'Copied!';
    setTimeout(() => (copyBtn.textContent = 'Copy'), 1000);
  }
};
clearBtn.onclick = () => { logArea.textContent = ''; };

dumpBtn.onclick = () => {
  const panels = document.querySelectorAll('[data-panel]');
  log(`--- ${panels.length} panels ---`);
  panels.forEach((p) => {
    const el = p as HTMLElement;
    const cs = getComputedStyle(el);
    const parent = el.parentElement;
    const pCs = parent ? getComputedStyle(parent) : null;
    log(
      `#${el.id} size=${el.offsetWidth}x${el.offsetHeight} fg=${cs.flexGrow} | parent=${parent?.id || parent?.tagName} parentDisplay=${pCs?.display} dir=${pCs?.flexDirection}`
    );
  });
};

const fmtTarget = (el: EventTarget | null) => {
  if (!(el instanceof Element)) return String(el);
  const ds = el.getAttribute('data-separator');
  const cls = el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '';
  return `${el.tagName.toLowerCase()}${cls}${ds ? `[data-separator=${ds}]` : ''}`;
};

['pointerdown', 'pointerup'].forEach((evt) => {
  document.addEventListener(
    evt,
    (e) => {
      const pe = e as PointerEvent;
      log(`${evt} target=${fmtTarget(pe.target)} defaultPrevented=${pe.defaultPrevented} buttons=${pe.buttons}`);
    },
    true
  );
});

// Drag event tracing (HTML5 DnD). If dragstart fires but drop/dragover don't,
// Tauri's native drag-drop handler is likely intercepting — see dragDropEnabled.
['dragstart', 'dragover', 'dragenter', 'dragleave', 'drop', 'dragend'].forEach((evt) => {
  document.addEventListener(
    evt,
    (e) => {
      const de = e as DragEvent;
      const types = de.dataTransfer ? Array.from(de.dataTransfer.types).join(',') : '';
      log(`${evt} target=${fmtTarget(de.target)} types=[${types}]`);
    },
    true
  );
});
let moveCount = 0;
document.addEventListener(
  'pointermove',
  (e) => {
    const pe = e as PointerEvent;
    if (pe.buttons === 0) return;
    moveCount++;
    if (moveCount % 5 === 0) log(`pointermove#${moveCount} target=${fmtTarget(pe.target)} defaultPrevented=${pe.defaultPrevented}`);
  },
  true
);

setInterval(() => {
  if (overlay.style.display === 'none') return;
  const panels = document.querySelectorAll('[data-panel]');
  if (!panels.length) return;
  const lines = ['LIVE SIZES (rAF):'];
  panels.forEach((p) => {
    const el = p as HTMLElement;
    lines.push(`  #${el.id.padEnd(14)} ${String(el.offsetWidth).padStart(4)}x${String(el.offsetHeight).padStart(4)}`);
  });
  liveArea.textContent = lines.join('\n');
}, 100);

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
    e.preventDefault();
    overlay.style.display = overlay.style.display === 'none' ? 'block' : 'none';
  }
});

log('debug overlay ready — Cmd+Shift+D to toggle');
// --- END DIAGNOSTIC ---

createRoot(document.getElementById('root')!).render(<App />)
