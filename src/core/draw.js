// ─────────────────────────────────────────────────────────────
//  draw.js — 共有描画プリミティブ
//  新しいゲームを書くときはここの関数だけ使う。
//  追加が必要な場合はこのファイルに追記してから使うこと。
// ─────────────────────────────────────────────────────────────
export const W = 360, H = 640;

/** 角丸矩形 */
export function rr(cx, x, y, w, h, r, fill, stroke, lw = 2) {
  cx.beginPath();
  cx.moveTo(x+r, y); cx.lineTo(x+w-r, y);
  cx.quadraticCurveTo(x+w, y,   x+w, y+r);
  cx.lineTo(x+w, y+h-r);
  cx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  cx.lineTo(x+r, y+h);
  cx.quadraticCurveTo(x, y+h,   x, y+h-r);
  cx.lineTo(x, y+r);
  cx.quadraticCurveTo(x, y,     x+r, y);
  cx.closePath();
  if (fill)   { cx.fillStyle = fill;   cx.fill(); }
  if (stroke) { cx.strokeStyle = stroke; cx.lineWidth = lw; cx.stroke(); }
}

/** 縁取りテキスト */
export function st(cx, text, x, y, size, fill = '#fff', stroke = '#000', align = 'center', base = 'middle') {
  cx.font = `bold ${size}px Arial`;
  cx.textAlign = align; cx.textBaseline = base;
  cx.lineWidth = Math.max(2, size / 7);
  cx.strokeStyle = stroke; cx.strokeText(text, x, y);
  cx.fillStyle = fill;     cx.fillText(text, x, y);
}

/**
 * ゲームエリア上部バナー（嘘広告感）+ 命令文 + タイマーバー + ライフハート
 * playing・miniresult ステート中に engine が呼ぶ。ゲームから呼ばない。
 */
export function drawHUD(cx, adGame, command, timerRatio, accentC, lives) {
  // 嘘広告バナー（上部80px）
  const band = cx.createLinearGradient(0, 0, W, 80);
  band.addColorStop(0, '#dd5500'); band.addColorStop(0.5, '#cc2200'); band.addColorStop(1, '#990000');
  cx.fillStyle = band; cx.fillRect(0, 0, W, 80);

  cx.font = 'bold 10px Arial'; cx.fillStyle = '#FFD700'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText(adGame, W/2, 14);
  cx.font = '11px Arial'; cx.fillStyle = '#ffcc44';
  cx.fillText('★★★★★  期間限定！', W/2, 30);

  // WarioWare 命令文ボックス
  rr(cx, 8, 40, W-16, 28, 6, 'rgba(0,0,0,0.65)', null);
  st(cx, command, W/2, 54, 14, '#fff', accentC);

  // タイマーバー
  rr(cx, 8, 71, W-16, 8, 4, 'rgba(0,0,0,0.5)', null);
  const tc = timerRatio > 0.5 ? '#44ff66' : timerRatio > 0.25 ? '#ffaa00' : '#ff4400';
  if (timerRatio > 0) rr(cx, 8, 71, (W-16) * timerRatio, 8, 4, tc, null);

  // ライフハート（右下）
  drawHearts(cx, W-78, 573, lives);
}

/** ライフハート。タイトル画面など HUD 以外でも使える。 */
export function drawHearts(cx, x, y, lives) {
  for (let i = 0; i < 3; i++) {
    cx.font = '20px Arial'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
    cx.fillText(i < lives ? '❤️' : '🖤', x + i*26, y);
  }
}

/** 丸いキャラアイコン（スプライトがない間の代替）*/
export function drawCharIcon(cx, x, y, name, color, r = 26) {
  cx.beginPath(); cx.arc(x, y, r, 0, Math.PI*2);
  cx.fillStyle = color; cx.fill();
  cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke();
  st(cx, name[0], x, y, r * 0.62, '#fff', '#000');
}

/** 左向き吹き出し（キャラアイコンの右隣に配置する想定）*/
export function drawBubble(cx, x, y, ...lines) {
  const h = 20 + lines.length * 18;
  rr(cx, x, y - h/2, 220, h, 8, 'rgba(255,255,255,0.93)', '#ccc', 1);
  // しっぽ
  cx.beginPath(); cx.moveTo(x, y - 8); cx.lineTo(x - 18, y); cx.lineTo(x, y + 8); cx.closePath();
  cx.fillStyle = 'rgba(255,255,255,0.93)'; cx.fill();
  cx.font = '11px Arial'; cx.fillStyle = '#222'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
  lines.forEach((line, i) => cx.fillText(line, x + 8, y - (lines.length - 1) * 9 + i * 18));
}
