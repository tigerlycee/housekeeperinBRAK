// ─────────────────────────────────────────────────────────────
//  screens/title.js — タイトル画面
// ─────────────────────────────────────────────────────────────
import { W, H, rr, st, drawHearts } from '../core/draw.js';

export function drawTitle(cx, stateT, lives) {
  // 背景（深夜の館）
  const bg = cx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#06061e'); bg.addColorStop(1, '#12062e');
  cx.fillStyle = bg; cx.fillRect(0, 0, W, H);

  // 星（点滅）
  for (let i = 0; i < 60; i++) {
    const sx = (i*61+7) % W, sy = (i*89+13) % H;
    cx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(stateT*1.4 + i*0.7));
    cx.fillStyle = '#fff';
    cx.fillRect(sx, sy, i%5===0 ? 2 : 1, i%5===0 ? 2 : 1);
  }
  cx.globalAlpha = 1;

  // タイトルフレーム
  rr(cx, 16, 115, W-32, 220, 16, '#0a0020', '#FFD700', 3);
  const band = cx.createLinearGradient(0, 115, 0, 148);
  band.addColorStop(0, '#FFD700'); band.addColorStop(1, '#FF8C00');
  rr(cx, 17, 116, W-34, 32, 16, band, null);
  cx.font = 'bold 11px Arial'; cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText('★  非公式ファンゲーム  ★', W/2, 132);

  st(cx, 'メイド・イン・',              W/2, 195, 22, '#FFD700', '#000');
  st(cx, 'ブルアカ',                    W/2, 233, 38, '#FF8800', '#000');
  st(cx, '～嘘広告ゲームをクリアせよ！～', W/2, 278, 12, '#aaaaff', '#000033');

  // キャラアイコン列（ゆらゆら）
  const chs = [
    { n:'アロナ', c:'#5599ff' }, { n:'ユウカ', c:'#ff8844' },
    { n:'コユキ', c:'#cc44ff' }, { n:'アスナ', c:'#ff4466' },
    { n:'トキ',  c:'#44cc88' },
  ];
  chs.forEach((ch, i) => {
    const x = 36 + i*62, y = 355 + Math.sin(stateT*2 + i*1.2) * 5;
    cx.beginPath(); cx.arc(x, y, 22, 0, Math.PI*2);
    cx.fillStyle = ch.c; cx.fill();
    cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke();
    st(cx, ch.n[0], x, y, 15, '#fff', 'rgba(0,0,0,0.4)');
    cx.font = '9px Arial'; cx.fillStyle = '#ccc';
    cx.textAlign = 'center'; cx.textBaseline = 'top';
    cx.fillText(ch.n, x, y + 26);
    cx.textBaseline = 'middle';
  });

  // 説明文
  cx.font = '12px Arial'; cx.fillStyle = 'rgba(200,200,255,0.7)'; cx.textAlign = 'center';
  cx.fillText('嘘広告が次々流れてくる！',   W/2, 420);
  cx.fillText('正しく操作してクリアせよ！', W/2, 438);

  // PROTO バッジ
  rr(cx, W-70, 8, 62, 20, 6, 'rgba(255,100,0,0.7)', null);
  cx.font = 'bold 10px Arial'; cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText('PROTOTYPE', W-39, 18);

  // タップ促進（点滅）
  cx.globalAlpha = 0.55 + 0.45 * Math.sin(stateT * 3);
  st(cx, 'タップしてスタート', W/2, 490, 18, '#fff', '#000');
  cx.globalAlpha = 1;

  drawHearts(cx, W/2 - 36, 540, lives);

  cx.font = '10px Arial'; cx.fillStyle = 'rgba(255,255,255,0.2)';
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText('unofficial fan game', W/2, 625);
}
