// ─────────────────────────────────────────────────────────────
//  data/games.js — ゲームメタデータ配列
//  新しいゲームを追加するときはここに1エントリ追加するだけでいい。
//  order は Wave の並び順。MVP は 3本。
// ─────────────────────────────────────────────────────────────
import { init as xInit, update as xUpdate, draw as xDraw, input as xInput }
  from '../games/game03_xbutton.js';
import { init as rInit, update as rUpdate, draw as rDraw, input as rInput }
  from '../games/game06_repair.js';
import { init as gInit, update as gUpdate, draw as gDraw, input as gInput }
  from '../games/game05_gacha.js';

export const GAMES = [
  {
    id:        'xbutton',
    command:   '消せ！',
    adTitle:   '【緊急警告】\nシャーレ端末に\nウイルス侵入！',
    adGame:    'VirusGuard EX ～護衛の意志～',
    char:      'アロナ',
    charColor: '#5599ff',
    timeLimit: 8,
    init: xInit, update: xUpdate, draw: xDraw, input: xInput,
  },
  {
    id:        'repair',
    command:   '直せ！',
    adTitle:   '館の廊下に穴が！\n正しい修繕アイテムを\n選べ！',
    adGame:    '放置修繕伝説 ～復興の書～',
    char:      'ユウカ',
    charColor: '#ff8844',
    timeLimit: 6,
    init: rInit, update: rUpdate, draw: rDraw, input: rInput,
  },
  {
    id:        'gacha',
    command:   '当てろ！',
    adTitle:   'SSR確率UP中！\n今すぐ引いて！\nあなただけに特別公開！',
    adGame:    '英雄の末裔 ～始原の覚醒～',
    char:      'コユキ',
    charColor: '#cc44ff',
    timeLimit: 7,
    init: gInit, update: gUpdate, draw: gDraw, input: gInput,
  },
];
