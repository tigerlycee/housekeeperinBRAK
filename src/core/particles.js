// ─────────────────────────────────────────────────────────────
//  particles.js — パーティクルシステム
//  ゲームファイルから spawnParts だけ import して呼んでよい。
// ─────────────────────────────────────────────────────────────
const randf = (a, b) => Math.random() * (b - a) + a;

let parts = [];

/** パーティクルを生成する。ゲームファイルから直接呼んでOK。 */
export function spawnParts(x, y, color, n, type = 'burst') {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI*2 / n) * i + randf(-0.4, 0.4);
    const spd = randf(90, 240);
    parts.push({
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - (type === 'burst' ? 60 : 0),
      color,
      sz:    randf(3, 8),
      life:  1,
      decay: randf(1.1, 2.4),
    });
  }
}

/** engine.js から毎フレーム呼ぶ */
export function updateParts(dt) {
  parts = parts.filter(p => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 250 * dt;
    p.life -= p.decay * dt;
    return p.life > 0;
  });
}

/** engine.js から毎フレーム呼ぶ（draw の最後に重ねる）*/
export function drawParts(cx) {
  parts.forEach(p => {
    cx.globalAlpha = Math.max(0, p.life);
    cx.fillStyle = p.color;
    cx.beginPath(); cx.arc(p.x, p.y, p.sz * Math.max(0, p.life), 0, Math.PI*2); cx.fill();
  });
  cx.globalAlpha = 1;
}

/** リセット時に呼ぶ */
export function resetParts() { parts = []; }
