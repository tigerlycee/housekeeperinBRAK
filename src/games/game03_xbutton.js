// ─────────────────────────────────────────────────────────────
//  game03_xbutton.js — 「規約に同意する」ウィンドウ閉じ「消せ！」
//  担当：アロナ
//  5枚のウィンドウが動き回る。「✓ 正解」のウィンドウの×だけ押す。
//  不正解×を押すと別の場所に再出現。_speedLevel でウィンドウが速くなる。
// ─────────────────────────────────────────────────────────────
import { W, H, rr, st } from '../core/draw.js';
import { spawnParts } from '../core/particles.js';

const randf = (a, b) => Math.random() * (b - a) + a;

const WW = 196, WH = 108, TITLE_H = 26, BTN_R = 11;

const WRONG_DEFS = [
  { title: '規約に同意する',   tc: '#0044cc', body: '同意しないとプレイできません' },
  { title: 'アップデート必須', tc: '#006600', body: '新バージョンが利用可能です'   },
  { title: 'お友達を招待！',   tc: '#880088', body: '招待で限定SSRプレゼント中'   },
  { title: '無料特典配布中！', tc: '#cc6600', body: '今すぐ受け取りはこちら'      },
];

function makeWin(correct, defIdx, level) {
  const spd = 45 + level * 18;
  const def = WRONG_DEFS[defIdx % WRONG_DEFS.length];
  return {
    correct,
    x:  randf(6, W - WW - 6),
    y:  randf(94, H - WH - 86),
    vx: randf(spd * 0.55, spd) * (Math.random() < 0.5 ? 1 : -1),
    vy: randf(spd * 0.35, spd * 0.65) * (Math.random() < 0.5 ? 1 : -1),
    title:  correct ? '⚠ 緊急通知'  : def.title,
    tc:     correct ? '#aa0000'     : def.tc,
    body:   correct ? '← この広告を今すぐ閉じてください！' : def.body,
    label:  correct ? '✓ 正解'      : '✗ 不正解',
    labelC: correct ? '#00bb44'     : '#cc2200',
  };
}

export function init(gd) {
  const level = gd._speedLevel ?? 0;
  gd.wins = [
    makeWin(true,  0, level),
    makeWin(false, 0, level),
    makeWin(false, 1, level),
    makeWin(false, 2, level),
    makeWin(false, 3, level),
  ];
  gd.wins.sort(() => Math.random() - 0.5);  // z順をシャッフル
}

export function update(gd, dt) {
  gd.wins.forEach(w => {
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    if (w.x < 4)        { w.x = 4;        w.vx =  Math.abs(w.vx); }
    if (w.x > W-WW-4)  { w.x = W-WW-4;  w.vx = -Math.abs(w.vx); }
    if (w.y < 90)       { w.y = 90;       w.vy =  Math.abs(w.vy); }
    if (w.y > H-WH-78) { w.y = H-WH-78; w.vy = -Math.abs(w.vy); }
  });
  return null;
}

export function draw(gd, cx, _stateT) {
  // OS風デスクトップ背景
  cx.fillStyle = '#c0c0c0'; cx.fillRect(0, 80, W, H - 80);
  cx.strokeStyle = 'rgba(0,0,0,0.07)'; cx.lineWidth = 1;
  for (let xi = 0; xi < W; xi += 32)  { cx.beginPath(); cx.moveTo(xi, 80); cx.lineTo(xi, H); cx.stroke(); }
  for (let yi = 80; yi < H; yi += 32) { cx.beginPath(); cx.moveTo(0, yi);  cx.lineTo(W, yi); cx.stroke(); }

  // ウィンドウを z 順（後ろ→前）に描画
  gd.wins.forEach(w => {
    const { x, y } = w;
    cx.shadowColor = 'rgba(0,0,0,0.3)'; cx.shadowBlur = 7; cx.shadowOffsetY = 3;
    rr(cx, x, y, WW, WH, 4, '#efefef', '#888', 1);
    cx.shadowBlur = 0; cx.shadowOffsetY = 0;

    // タイトルバー
    cx.fillStyle = w.tc;
    cx.beginPath();
    cx.moveTo(x+4, y); cx.lineTo(x+WW-4, y);
    cx.quadraticCurveTo(x+WW, y, x+WW, y+4);
    cx.lineTo(x+WW, y+TITLE_H); cx.lineTo(x, y+TITLE_H); cx.lineTo(x, y+4);
    cx.quadraticCurveTo(x, y, x+4, y);
    cx.closePath(); cx.fill();

    cx.font = 'bold 10px Arial'; cx.fillStyle = '#fff';
    cx.textAlign = 'left'; cx.textBaseline = 'middle';
    cx.fillText(w.title, x+8, y + TITLE_H/2);

    // × ボタン
    const bx = x + WW - BTN_R - 6, by = y + TITLE_H/2;
    cx.beginPath(); cx.arc(bx, by, BTN_R, 0, Math.PI*2);
    cx.fillStyle = '#ff4444'; cx.fill();
    cx.font = `bold ${BTN_R + 5}px Arial`;
    cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText('×', bx, by + 1);

    // 本文ラベル
    st(cx, w.label, x + WW/2, y + TITLE_H + 24, 16, w.labelC, '#000');
    cx.font = '9px Arial'; cx.fillStyle = '#555';
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(w.body, x + WW/2, y + TITLE_H + 52);
    cx.fillText('━━━━━━━━━━━━━━━', x + WW/2, y + TITLE_H + 66);
    cx.fillStyle = w.correct ? '#009933' : '#cc0000';
    cx.font = 'bold 9px Arial';
    cx.fillText(w.correct ? '▶ この × を押してください' : '× を押しても何も起きません', x + WW/2, y + TITLE_H + 79);
  });
}

export function input(gd, x, y, type) {
  if (type !== 'tap') return null;

  // 前面（配列末尾）のウィンドウから判定
  for (let i = gd.wins.length - 1; i >= 0; i--) {
    const w = gd.wins[i];
    const bx = w.x + WW - BTN_R - 6, by = w.y + TITLE_H/2;
    if (Math.hypot(x - bx, y - by) < BTN_R + 10) {
      if (w.correct) {
        spawnParts(bx, by, '#44ff88', 20, 'burst');
        return 'win';
      }
      // 不正解：別の場所に再出現
      const level = gd._speedLevel ?? 0;
      gd.wins.splice(i, 1, makeWin(false, i, level));
      spawnParts(bx, by, '#ff5500', 8, 'burst');
      return null;
    }
    // ウィンドウ本体をタップしたら手前に持ってくる（z 順変更）
    if (x >= w.x && x <= w.x+WW && y >= w.y && y <= w.y+WH) {
      const [win] = gd.wins.splice(i, 1);
      gd.wins.push(win);
      return null;
    }
  }
  return null;
}
