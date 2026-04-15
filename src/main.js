// ─────────────────────────────────────────────────────────────
//  main.js — エントリーポイント
//  Canvas の初期化・入力セットアップ・ゲームループだけ。
//  ロジックは engine.js へ。
// ─────────────────────────────────────────────────────────────
import { draw, update, onTap, onDragStart, onDrag, onDragEnd, debugStart } from './core/engine.js';
import { setupInput } from './core/input.js';

const canvas = document.getElementById('c');
const cx     = canvas.getContext('2d');

canvas.width  = 360;
canvas.height = 640;

setupInput(canvas, 360, 640, {
  onTap,
  onDragStart,
  onDrag,
  onDragEnd,
});

let prevT = 0;
function loop(t) {
  const dt = Math.min((t - prevT) / 1000, 0.05);
  prevT = t;
  update(dt);
  draw(cx, canvas);
  requestAnimationFrame(loop);
}
requestAnimationFrame(t => { prevT = t; requestAnimationFrame(loop); });

// デバッグ：?game=xbutton のように指定すると特定ゲームから即スタート
const dbgGame = new URLSearchParams(location.search).get('game');
if (dbgGame) debugStart(dbgGame);
