// ─────────────────────────────────────────────────────────────
//  engine.js — ステートマシン・ゲームループ
//
//  ゲームファイルを直接知らない。GAMES 配列を通じてのみ通信する。
//  ゲームは 'win'|'lose'|null を返すだけ。engine が遷移を決定する。
//
//  ステート：title → adflash → playing → miniresult
//           → (次へ or gameover or finalscore)
// ─────────────────────────────────────────────────────────────
import { GAMES }                              from '../data/games.js';
import { updateParts, drawParts, resetParts } from './particles.js';
import { drawHUD }                              from './draw.js';
import { drawTitle }                           from '../screens/title.js';
import { initAdFlash, drawAdFlash }            from '../screens/adflash.js';
import { drawMiniResult }                      from '../screens/result.js';
import { drawGameOver }                        from '../screens/gameover.js';
import { getRank }                             from '../data/ranks.js';
import { getBest, saveBest }                   from './storage.js';

// ── ゲーム状態（このモジュール内のみ） ───────────────────────
let S                = 'title';
let gIdx             = 0;
let score            = 0;
let lives            = 3;
let stateT           = 0;
let gameT            = 0;
let gameTMax         = 0;
let lastResult       = null;
let gd               = {};
let clearCount       = 0;     // 総クリア数
let speedJustUpped   = false; // 3クリアごとに true → result 画面で表示
let isNewBest        = false; // ゲームオーバー時に自己ベスト更新したか

// ── 内部ヘルパー ─────────────────────────────────────────────
// 3クリアごとに速度アップ（最大 50% 短縮）
function speedMultiplier() {
  return Math.max(0.5, 1 - Math.floor(clearCount / 3) * 0.1);
}

function endGame(result) {
  if (S !== 'playing') return;
  lastResult = result;
  if (result === 'win') {
    const timeBonus = Math.floor(Math.max(0, gameT) * 20);
    score += 100 + timeBonus;
    clearCount++;
    speedJustUpped = (clearCount > 0 && clearCount % 3 === 0);
  } else {
    lives--;
    speedJustUpped = false;
  }
  S = 'miniresult'; stateT = 0;
}

function startNext() {
  if (lives <= 0) {
    const rank = getRank(score);
    isNewBest = saveBest(score, clearCount, rank.title);
    S = 'gameover'; stateT = 0; return;
  }
  // 無限ループ：全ゲームをクリアしてもループする
  gIdx = (gIdx + 1) % GAMES.length;
  initAdFlash(GAMES[gIdx]);
  S = 'adflash'; stateT = 0;
}

function launchGame(idx) {
  // _speedLevel をゲームに渡すことで内部速度も上げられる
  gd = { _speedLevel: Math.floor(clearCount / 3) };
  GAMES[idx].init(gd);
  gameT = gameTMax = GAMES[idx].timeLimit * speedMultiplier();
  S = 'playing'; stateT = 0;
}

// ── 公開 API ─────────────────────────────────────────────────
export function resetAll() {
  S = 'title'; gIdx = 0; score = 0; lives = 3;
  stateT = 0; gd = {}; clearCount = 0; speedJustUpped = false; isNewBest = false;
  resetParts();
}

/** デバッグ用：URLパラメータ ?game=<id> で特定ゲームから即スタート */
export function debugStart(gameId) {
  const idx = GAMES.findIndex(g => g.id === gameId);
  if (idx === -1) { console.warn(`[debug] game id "${gameId}" not found`); return; }
  resetAll();
  gIdx = idx;
  launchGame(idx);
}

export function onTap(x, y) {
  switch (S) {
    case 'title':
      initAdFlash(GAMES[0]);
      S = 'adflash'; stateT = 0;
      break;

    // adflash はスキップ不可（命令文を必ず見せる）

    case 'playing': {
      const res = GAMES[gIdx].input(gd, x, y, 'tap');
      if (res === 'win' || res === 'lose') endGame(res);
      break;
    }

    case 'miniresult':
      if (stateT > 0.38) startNext();
      break;

    case 'gameover':
      // もう一度ボタン
      if (y > 452 && y < 514) { resetAll(); break; }
      // シェアボタン
      if (y > 524 && y < 570) {
        const rank = getRank(score);
        const txt  = `メイド・イン・ブルアカ\nスコア: ${score}pt / ${rank.title}\n${clearCount}本クリア\n#メイドインブルアカ #ブルアカ`;
        if (navigator.share) navigator.share({ title: 'メイド・イン・ブルアカ', text: txt }).catch(() => {});
        else alert(txt);
      }
      break;
  }
}

export function onDragStart(x, y) {
  if (S !== 'playing') return;
  const res = GAMES[gIdx].input?.(gd, x, y, 'drag_start');
  if (res === 'win' || res === 'lose') endGame(res);
}

export function onDrag(x, y) {
  if (S !== 'playing') return;
  const res = GAMES[gIdx].input?.(gd, x, y, 'drag');
  if (res === 'win' || res === 'lose') endGame(res);
}

export function onDragEnd(x, y) {
  if (S !== 'playing') return;
  const res = GAMES[gIdx].input?.(gd, x, y, 'drag_end');
  if (res === 'win' || res === 'lose') endGame(res);
}

export function update(dt) {
  stateT += dt;
  updateParts(dt);

  // adflash は自動で次へ進む
  if (S === 'adflash' && stateT >= 1.5) {
    launchGame(gIdx);
    return;
  }

  if (S === 'playing') {
    gameT -= dt;
    // ゲーム自身の update（ガチャ等の遅延結果もここで受け取る）
    const res = GAMES[gIdx].update(gd, dt);
    if (res === 'win' || res === 'lose') { endGame(res); return; }
    // タイムアップ
    if (gameT <= 0) endGame('lose');
  }

  // miniresult は自動で次へ進む
  if (S === 'miniresult' && stateT >= 1.7) startNext();
}

export function draw(cx, canvas) {
  cx.clearRect(0, 0, canvas.width, canvas.height);

  switch (S) {
    case 'title':
      drawTitle(cx, stateT, lives);
      break;

    case 'adflash':
      drawAdFlash(cx, stateT);
      break;

    case 'playing': {
      const g = GAMES[gIdx];
      g.draw(gd, cx, stateT);
      drawHUD(cx, g.adGame, g.command, gameT / gameTMax, g.charColor, lives);
      break;
    }

    case 'miniresult': {
      const g = GAMES[gIdx];
      g.draw(gd, cx, stateT);
      drawHUD(cx, g.adGame, g.command, gameT / gameTMax, g.charColor, lives);
      drawMiniResult(cx, lastResult, stateT, lives, speedJustUpped);
      break;
    }

    case 'gameover':
      drawGameOver(cx, score, clearCount, getBest(), isNewBest);
      break;
  }

  drawParts(cx);
}
