// ─────────────────────────────────────────────────────────────
//  input.js — タッチ/マウス入力の正規化
//  キャンバス座標への変換と tap/drag の分類だけ行う。
//  ゲームロジックは一切持たない。
// ─────────────────────────────────────────────────────────────

/**
 * @param {HTMLCanvasElement} canvas
 * @param {number} W  論理幅
 * @param {number} H  論理高さ
 * @param {{ onTap, onDragStart, onDrag, onDragEnd }} callbacks
 */
export function setupInput(canvas, W, H, { onTap, onDragStart, onDrag, onDragEnd }) {
  const DRAG_THRESHOLD = 8;

  function toCanvas(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (clientX - r.left) * (W / r.width),
      y: (clientY - r.top)  * (H / r.height),
    };
  }

  let dragging  = false;
  let dragMoved = false;
  let startPos  = null;

  // ── マウス ──────────────────────────────────
  canvas.addEventListener('mousedown', e => {
    e.preventDefault();
    dragging = true; dragMoved = false;
    startPos = toCanvas(e.clientX, e.clientY);
    onDragStart?.(startPos.x, startPos.y);
  });

  canvas.addEventListener('mousemove', e => {
    if (!dragging) return;
    e.preventDefault();
    const p = toCanvas(e.clientX, e.clientY);
    if (!dragMoved && Math.hypot(p.x - startPos.x, p.y - startPos.y) > DRAG_THRESHOLD) {
      dragMoved = true;
    }
    if (dragMoved) onDrag?.(p.x, p.y);
  });

  canvas.addEventListener('mouseup', e => {
    if (!dragging) return;
    e.preventDefault();
    dragging = false;
    const p = toCanvas(e.clientX, e.clientY);
    if (!dragMoved) onTap?.(startPos.x, startPos.y);
    else            onDragEnd?.(p.x, p.y);
    dragMoved = false;
  });

  // ── タッチ ──────────────────────────────────
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.touches[0];
    dragging = true; dragMoved = false;
    startPos = toCanvas(t.clientX, t.clientY);
    onDragStart?.(startPos.x, startPos.y);
  }, { passive: false });

  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (!dragging) return;
    const t = e.touches[0];
    const p = toCanvas(t.clientX, t.clientY);
    if (!dragMoved && Math.hypot(p.x - startPos.x, p.y - startPos.y) > DRAG_THRESHOLD) {
      dragMoved = true;
    }
    if (dragMoved) onDrag?.(p.x, p.y);
  }, { passive: false });

  canvas.addEventListener('touchend', e => {
    e.preventDefault();
    if (!dragging) return;
    dragging = false;
    const t = e.changedTouches[0];
    const p = toCanvas(t.clientX, t.clientY);
    if (!dragMoved) onTap?.(startPos.x, startPos.y);
    else            onDragEnd?.(p.x, p.y);
    dragMoved = false;
  }, { passive: false });
}
