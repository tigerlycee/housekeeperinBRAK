// ─────────────────────────────────────────────────────────────
//  screens/result.js — ミニゲーム結果オーバーレイ（CLEARED!/ミス！）
// ─────────────────────────────────────────────────────────────
import { W, H, st } from '../core/draw.js';

/**
 * @param {boolean} speedJustUpped  このクリアで速度アップしたか
 */
export function drawMiniResult(cx, lastResult, stateT, lives, speedJustUpped) {
  const a = Math.min(stateT * 2.8, 0.86);
  cx.fillStyle = lastResult === 'win'
    ? `rgba(0,150,55,${a})`
    : `rgba(150,0,0,${a})`;
  cx.fillRect(0, 0, W, H);

  if (lastResult === 'win') {
    st(cx, 'クリア！',  W/2, H/2 - 52, 58, '#FFD700', '#000');
    st(cx, 'CLEARED!', W/2, H/2 + 60, 22, 'rgba(255,255,200,0.65)', '#000');

    // 速度アップ通知
    if (speedJustUpped) {
      const flash = Math.abs(Math.sin(stateT * 10));
      cx.globalAlpha = 0.6 + 0.4 * flash;
      st(cx, '⚡ SPEED UP! ⚡', W/2, H/2 + 18, 28, '#ff4400', '#000');
      cx.globalAlpha = 1;
    }
  } else {
    st(cx, 'ミス…',                   W/2, H/2 - 52, 58, '#ff7777', '#000');
    st(cx, '広告はスキップされました', W/2, H/2 + 18, 16, '#fff',    '#000');
    st(cx, `残り ❤ ${lives}`,         W/2, H/2 + 58, 20, '#ffaaaa', '#000');
  }

  if (stateT > 0.75) {
    cx.globalAlpha = Math.min((stateT - 0.75) / 0.55, 1);
    st(cx, '次の広告…', W/2, H/2 + 118, 18, '#fff', '#000');
    cx.globalAlpha = 1;
  }
}
