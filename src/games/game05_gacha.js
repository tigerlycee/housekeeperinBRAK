// ─────────────────────────────────────────────────────────────
//  game05_gacha.js — ガチャルーレット「当てろ！」
//  担当：コユキ
//  リールが流れ続ける。両端の ▶ マーカーがSSRを指したときにタップ。
//  タップした瞬間の位置で即判定。リールは止まらない。
//  _speedLevel でリール速度が上がる。
// ─────────────────────────────────────────────────────────────
import { W, H, rr, st } from '../core/draw.js';
import { spawnParts } from '../core/particles.js';

const RDEFS = [
  { r:'N',   c:'#777777', ch:'アロナ' },
  { r:'R',   c:'#3399ff', ch:'ユウカ' },
  { r:'SR',  c:'#9944ff', ch:'コユキ' },
  { r:'SSR', c:'#FFD700', ch:'アスナ' },  // SSR ① index 3
  { r:'SR',  c:'#9944ff', ch:'ネル'   },
  { r:'R',   c:'#3399ff', ch:'トキ'   },
  { r:'N',   c:'#777777', ch:'カリン' },
  { r:'SSR', c:'#FFD700', ch:'モモイ' },  // SSR ② index 7
  { r:'SR',  c:'#9944ff', ch:'ノア'   },
  { r:'N',   c:'#777777', ch:'ミドリ' },
];

const GCH  = 88;
const GCG  = 8;
const GCHT = GCH + GCG;
const GN   = RDEFS.length;

// ▶ マーカーの Y 位置（この行がSSRなら当たり）
const POINTER_Y = 316;

// POINTER_Y にいるカードを返す
function getCardAtPointer(gd) {
  const startY = 128;
  const offset = -(gd.sy % GCHT);
  for (let vi = -1; vi <= 7; vi++) {
    const cY = startY + vi * GCHT + offset;
    // GCG ギャップも含めて全幅で判定（隙間なし）
    if (POINTER_Y >= cY && POINTER_Y < cY + GCHT) {
      const idx = ((Math.floor(gd.sy / GCHT) + vi) % GN + GN) % GN;
      return RDEFS[idx];
    }
  }
  return RDEFS[0];
}

export function init(gd) {
  const level   = gd._speedLevel ?? 0;
  gd.sy         = 0;
  gd.spd        = 160 + level * 55;  // レベルごとに速くなる
  gd.tapped     = false;
  gd.lockedCard = null;
  gd.pendRes    = null;
  gd.pendDelay  = 0;
  gd.flashTimer = 0;
}

export function update(gd, dt) {
  gd.flashTimer += dt;
  // タップ後もリールは流れ続ける（ルーレット感）
  gd.sy = (gd.sy + gd.spd * dt) % (GN * GCHT);

  if (gd.pendRes) {
    gd.pendDelay -= dt;
    if (gd.pendDelay <= 0) {
      const res = gd.pendRes;
      gd.pendRes = null;
      return res;
    }
  }
  return null;
}

export function draw(gd, cx, _stateT) {
  // 宇宙風背景
  const bg = cx.createLinearGradient(0, 80, 0, H);
  bg.addColorStop(0, '#060020'); bg.addColorStop(1, '#180050');
  cx.fillStyle = bg; cx.fillRect(0, 80, W, H - 80);
  cx.fillStyle = 'rgba(255,255,255,0.3)';
  for (let i = 0; i < 40; i++) cx.fillRect((i*53)%W, 80 + (i*79)%(H-80), 1, 1);

  const rX = (W - 228) / 2;
  const startY = 128;
  const offset = -(gd.sy % GCHT);

  // ── カードリール ──────────────────────────────────────────
  for (let vi = -1; vi <= 6; vi++) {
    const cY = startY + vi * GCHT + offset;
    if (cY + GCH < 88 || cY > H - 10) continue;

    const idx  = ((Math.floor(gd.sy / GCHT) + vi) % GN + GN) % GN;
    const card = RDEFS[idx];
    const isSSR = card.r === 'SSR';

    // ▶ マーカー行は明るく
    const atPointer = (POINTER_Y >= cY && POINTER_Y < cY + GCHT);
    if (isSSR) { cx.shadowColor = '#FFD700'; cx.shadowBlur = 14; }
    rr(cx, rX, cY, 228, GCH, 10,
      atPointer ? `rgba(255,255,255,${isSSR ? 0.22 : 0.10})` : `rgba(255,255,255,${isSSR ? 0.11 : 0.03})`,
      card.c, isSSR ? 3 : 1.5);
    cx.shadowBlur = 0;

    // レアリティバー（左端）
    cx.fillStyle = card.c; cx.fillRect(rX, cY, 5, GCH);

    cx.font = 'bold 30px Arial'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
    cx.fillStyle = card.c;
    cx.fillText(card.r, rX + 18, cY + GCH/2);
    cx.font = '15px Arial'; cx.fillStyle = '#ddd'; cx.textAlign = 'right';
    cx.fillText(card.ch, rX + 218, cY + GCH/2);
  }

  // ── ▶ マーカー（両端、固定位置） ─────────────────────────
  const markerCard = getCardAtPointer(gd);
  const isSSRNow   = markerCard.r === 'SSR';

  // マーカー色：SSRが来たら金色に点滅
  const mColor = isSSRNow
    ? `hsl(45,100%,${55 + 20 * Math.abs(Math.sin(gd.flashTimer * 12))}%)`
    : 'rgba(255,255,255,0.7)';

  // 左 ▶
  cx.fillStyle = mColor;
  cx.beginPath();
  cx.moveTo(rX - 10,      POINTER_Y);
  cx.lineTo(rX - 10 - 18, POINTER_Y - 13);
  cx.lineTo(rX - 10 - 18, POINTER_Y + 13);
  cx.closePath(); cx.fill();

  // 右 ◀
  cx.beginPath();
  cx.moveTo(rX + 228 + 10,      POINTER_Y);
  cx.lineTo(rX + 228 + 10 + 18, POINTER_Y - 13);
  cx.lineTo(rX + 228 + 10 + 18, POINTER_Y + 13);
  cx.closePath(); cx.fill();

  // SSRが▶位置にいるとき：横ラインを光らせる
  if (isSSRNow) {
    cx.globalAlpha = 0.25 + 0.2 * Math.abs(Math.sin(gd.flashTimer * 12));
    cx.fillStyle = '#FFD700';
    cx.fillRect(0, POINTER_Y - 13, W, 26);
    cx.globalAlpha = 1;
  }

  // ── コユキアイコン ────────────────────────────────────────
  cx.beginPath(); cx.arc(46, 163, 27, 0, Math.PI*2);
  cx.fillStyle = '#cc44ff'; cx.fill();
  cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke();
  st(cx, 'コ', 46, 163, 16, '#fff', '#000');

  if (!gd.tapped) {
    cx.globalAlpha = 0.65 + 0.35 * Math.sin(gd.flashTimer * 7);
    st(cx, 'タップ！', 46, 203, 13, '#FFD700', '#000');
    cx.globalAlpha = 1;
  } else {
    const c = gd.lockedCard;
    st(cx, c?.r === 'SSR' ? '✨SSR！' : c?.r ?? '…', 46, 203, 13,
      c?.r === 'SSR' ? '#FFD700' : '#aaa', '#000');
  }
}

export function input(gd, _x, _y, type) {
  if (type !== 'tap' || gd.tapped) return null;
  gd.tapped     = true;
  gd.lockedCard = getCardAtPointer(gd);

  const win = gd.lockedCard.r === 'SSR';
  spawnParts(W/2, POINTER_Y, win ? '#FFD700' : '#6644aa', win ? 26 : 12, 'burst');
  gd.pendRes   = win ? 'win' : 'lose';
  gd.pendDelay = 0.65;
  return null;
}
