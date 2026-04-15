// ─────────────────────────────────────────────────────────────
//  screens/gameover.js — ゲームオーバー画面（スコア表示込み）
//  endless ループなので finalscore は廃止。ここにまとめる。
// ─────────────────────────────────────────────────────────────
import { W, H, rr, st } from '../core/draw.js';
import { getRank } from '../data/ranks.js';

function drawReplayBtn(cx) {
  rr(cx, 50, 458, W-100, 52, 12, '#FF6600', '#FFD700', 2);
  st(cx, 'もう一度', W/2, 484, 22, '#fff', '#000');
}

/**
 * @param {object} best   getBest() の戻り値
 * @param {boolean} isNewBest  このゲームで自己ベストを更新したか
 */
export function drawGameOver(cx, score, clearCount, best, isNewBest) {
  const bg = cx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1a0000'); bg.addColorStop(1, '#000');
  cx.fillStyle = bg; cx.fillRect(0, 0, W, H);

  // 星
  cx.fillStyle = 'rgba(255,255,255,0.2)';
  for (let i = 0; i < 40; i++) cx.fillRect((i*61+7)%W, (i*89+13)%H, 1, 1);

  st(cx, 'GAME OVER', W/2, 115, 44, '#ff5555', '#000');

  // ── 自己ベスト更新バナー ──────────────────────────────────
  if (isNewBest) {
    rr(cx, 60, 132, W-120, 26, 8, '#FFD700', '#ff9900', 2);
    st(cx, '★ 自己ベスト更新！', W/2, 145, 12, '#000', 'transparent');
  }

  // ── 今回のスコア ─────────────────────────────────────────
  rr(cx, 24, 164, W-48, 120, 12, 'rgba(255,255,255,0.04)', '#ff5555', 1);
  st(cx, `${score}`, W/2, 210, 58, '#fff', '#000');
  st(cx, 'pt',       W/2, 258, 18, '#aaa', '#000');

  const rank = getRank(score);
  st(cx, rank.title, W/2, 278, 12, rank.color, '#000');

  // クリア数
  cx.font = '13px Arial'; cx.fillStyle = 'rgba(200,200,255,0.7)';
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText(`${clearCount} 本クリア`, W/2, 300);

  // ── ベストスコア表示 ─────────────────────────────────────
  if (best.score > 0) {
    rr(cx, 24, 312, W-48, 44, 8, 'rgba(255,215,0,0.06)', 'rgba(255,215,0,0.3)', 1);
    cx.font = '11px Arial'; cx.fillStyle = 'rgba(255,215,0,0.55)';
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText('BEST', W/2, 326);
    st(cx, `${best.score} pt`, W/2, 344, 13, '#FFD700', '#000');
  }

  // ── プラナ（煽り役） ─────────────────────────────────────
  const planaY = best.score > 0 ? 390 : 376;
  cx.beginPath(); cx.arc(W/2, planaY, 32, 0, Math.PI*2);
  cx.fillStyle = '#884acc'; cx.fill();
  cx.strokeStyle = '#FFD700'; cx.lineWidth = 3; cx.stroke();
  st(cx, 'プ', W/2, planaY, 18, '#fff', '#000');
  cx.font = '12px Arial'; cx.fillStyle = '#cc88ff';
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText('「やっぱりそうでしたか。先生。」', W/2, planaY + 44);

  drawReplayBtn(cx);

  // シェアボタン
  rr(cx, 50, 524, W-100, 44, 10, 'rgba(29,161,242,0.75)', '#1DA1F2', 2);
  st(cx, '📢 スコアをシェア', W/2, 546, 15, '#fff', '#000');

  cx.font = '10px Arial'; cx.fillStyle = 'rgba(255,255,255,0.15)';
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText('unofficial fan game / 非公式ファンゲーム', W/2, 624);
}
