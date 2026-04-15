// ─────────────────────────────────────────────────────────────
//  _template.js — ゲーム実装テンプレート（AIへの設計図）
//
//  新ゲームを作るときはこのファイルをコピーしてリネームする。
//
//  ルール（これを守らないとゴッドコードになる）：
//    1. engine.js を import しない
//    2. input()/update() は endGame() を呼ばない
//       → 'win' | 'lose' | null を return するだけ
//    3. 描画は draw.js のプリミティブを使う（cx 直接操作は可）
//    4. ゲーム状態は gd オブジェクト1つで完結させる（グローバル変数禁止）
//    5. 120行以内に収める（超えたら関数を下部に切り出す）
// ─────────────────────────────────────────────────────────────
import { W, H, rr, st, drawBubble, drawCharIcon } from '../core/draw.js';
import { spawnParts } from '../core/particles.js';

// ── ゲーム固有の定数はここに置く ─────────────────────────────

// ─────────────────────────────────────────────────────────────

/**
 * ゲーム開始時に1回呼ばれる。gd を初期化する。
 * @param {object} gd - ゲーム状態オブジェクト（空で渡される）
 */
export function init(gd) {
  gd.example = 0;
}

/**
 * フレームごとに呼ばれる。gd を更新する。
 * 遅延してゲームを終わらせたい場合（ガチャ等）は 'win'|'lose' を return する。
 *
 * @param {object} gd
 * @param {number} dt - 前フレームからの経過秒
 * @returns {'win' | 'lose' | null}
 */
export function update(gd, dt) {
  gd.example += dt;
  return null;
}

/**
 * フレームごとに呼ばれる。y=80 以下を描画する（上部80pxはHUD）。
 *
 * @param {object} gd
 * @param {CanvasRenderingContext2D} cx
 * @param {number} stateT - ゲーム開始からの経過秒（アニメ用）
 */
export function draw(gd, cx, stateT) {
  // 背景
  cx.fillStyle = '#111';
  cx.fillRect(0, 80, W, H - 80);

  // ゲームの描画...
  st(cx, 'ここにゲームを実装', W/2, H/2, 18, '#fff', '#000');
}

/**
 * タッチ/クリック時に呼ばれる。
 * drag_start/drag/drag_end は使わないゲームでは type !== 'tap' で早期 return する。
 *
 * @param {object} gd
 * @param {number} x - キャンバス座標
 * @param {number} y
 * @param {'tap' | 'drag_start' | 'drag' | 'drag_end'} type
 * @returns {'win' | 'lose' | null}
 */
export function input(gd, x, y, type) {
  if (type !== 'tap') return null;
  // 判定...
  return null;
}
