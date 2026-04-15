// ─────────────────────────────────────────────────────────────
//  screens/adflash.js — 広告フラッシュ画面
//  遷移時に initAdFlash(game) を呼び、毎フレーム drawAdFlash(cx, stateT) を呼ぶ。
//  stateT >= 1.5 で engine が自動的に次のステートへ遷移する。
//  最後の 0.4s で WarioWare 命令文が大きく表示される。
// ─────────────────────────────────────────────────────────────
import { W, H, rr, st } from '../core/draw.js';

let adD = {};

export function initAdFlash(game) {
  adD = {
    lines:   game.adTitle.split('\n'),
    adGame:  game.adGame,
    char:    game.char,
    cc:      game.charColor,
    command: game.command,
  };
}

export function drawAdFlash(cx, stateT) {
  const TOTAL = 1.5;
  const p = Math.min(stateT / TOTAL, 1);

  // 背景
  const bg = cx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#cc5500'); bg.addColorStop(0.5, '#aa1100'); bg.addColorStop(1, '#660000');
  cx.fillStyle = bg; cx.fillRect(0, 0, W, H);

  // 回転スパークル
  for (let i = 0; i < 24; i++) {
    const a = (stateT*55 + i*15) * Math.PI / 180;
    const d = 55 + i*7;
    cx.globalAlpha = 0.35;
    cx.fillStyle = '#FFD700';
    cx.beginPath(); cx.arc(W/2 + Math.cos(a)*d, H/2 + Math.sin(a)*d*0.5, 3, 0, Math.PI*2); cx.fill();
  }
  cx.globalAlpha = 1;

  // 架空ゲームバナー
  rr(cx, 15, 38, W-30, 80, 10, 'rgba(0,0,0,0.78)', '#FFD700', 2);
  cx.font = 'bold 10px Arial'; cx.fillStyle = '#FFD700'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText('★ 新作ゲーム配信中！ ★', W/2, 60);
  cx.font = 'bold 14px Arial'; cx.fillStyle = '#fff';
  cx.fillText(adD.adGame, W/2, 82);
  cx.font = '9px Arial'; cx.fillStyle = '#ffcc44';
  cx.fillText('今すぐダウンロード！ 限定SSR配布中！', W/2, 104);

  // 広告本文（画面中央）
  const totalH = adD.lines.length * 46;
  adD.lines.forEach((ln, i) => {
    st(cx, ln, W/2, H/2 - totalH/2 + i*46 + 15, 27, '#fff', '#000');
  });

  // キャラアイコン
  cx.beginPath(); cx.arc(W/2, H-155, 46, 0, Math.PI*2);
  cx.fillStyle = adD.cc; cx.fill();
  cx.strokeStyle = '#FFD700'; cx.lineWidth = 4; cx.stroke();
  st(cx, adD.char, W/2, H-155, 14, '#fff', '#000');
  cx.font = '12px Arial'; cx.fillStyle = '#FFD700'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText('担当：' + adD.char, W/2, H-100);

  // WarioWare 命令文（最後の 0.4s でフェードイン、大きく）
  const CMD_START = 0.73;
  if (p > CMD_START) {
    const a = (p - CMD_START) / (1 - CMD_START);
    cx.fillStyle = `rgba(0,0,0,${a * 0.72})`; cx.fillRect(0, 0, W, H);
    cx.globalAlpha = a;
    st(cx, adD.command, W/2, H/2, 96, '#FFD700', '#000');
    cx.globalAlpha = 1;
  }
}
