// ─────────────────────────────────────────────────────────────
//  game06_repair.js — 修繕ドラッグ「直せ！」
//  担当：ユウカ
//  3シナリオからランダムに出題。正解アイテムをドラッグして穴に置く。
//  ドラッグ操作：drag_start でつかむ → drag で追従 → drag_end で置く
//  タップ操作  ：tap でつかむ → tap で置く（デスクトップ向け）
// ─────────────────────────────────────────────────────────────
import { W, H, rr, st } from '../core/draw.js';
import { spawnParts } from '../core/particles.js';

const CHOICES = [
  { label:'ベニヤ板',    emoji:'🪵', scale:0.72, desc:'修繕に最適',  hot:false },
  { label:'ダイナマイト', emoji:'💣', scale:1.28, desc:'一発解決！',  hot:true  },
  { label:'バナナ',     emoji:'🍌', scale:1.0,  desc:'とりあえず', hot:false },
];

// シナリオ：どのアイテムが正解か、ユウカの台詞
const SCENARIOS = [
  { correct:0, bubble1:'穴を塞いで！',       bubble2:'ベニヤ板を穴まで持っていって！' },
  { correct:1, bubble1:'爆破で拡張工事！',   bubble2:'ダイナマイトを穴に仕掛けて！'   },
  { correct:2, bubble1:'トラップを設置！',   bubble2:'バナナを穴の前に置いて！'        },
];

// 穴の位置
const HOLE = { x: W/2, y: 285, rx: 62, ry: 25 };
// アイテムカード配置
const CARD = { y: 370, w: 95, h: 116, gap: 111, startX: 18 };

function cardCenter(i) {
  return { x: CARD.startX + i * CARD.gap + CARD.w/2, y: CARD.y + CARD.h/2 };
}

function hitCard(x, y, i) {
  const ix = CARD.startX + i * CARD.gap;
  return x >= ix && x <= ix + CARD.w && y >= CARD.y && y <= CARD.y + CARD.h;
}

function hitHole(x, y) {
  const dx = (x - HOLE.x) / HOLE.rx;
  const dy = (y - HOLE.y) / (HOLE.ry * 2.8);
  return dx*dx + dy*dy <= 1;
}

export function init(gd) {
  gd.scenario = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)];
  gd.items    = [...CHOICES].sort(() => Math.random() - 0.5);
  gd.heldIdx  = null;   // 持っているアイテムの index（gd.items の添字）
  gd.holdPos  = null;   // ドラッグ中の座標
}

export function update(_gd, _dt) { return null; }

export function draw(gd, cx, stateT) {
  // 館の廊下風背景
  cx.fillStyle = '#1e1008'; cx.fillRect(0, 80, W, H - 80);
  for (let i = 0; i < 11; i++) {
    cx.fillStyle = i%2===0 ? '#271408' : '#1e1008';
    cx.fillRect(0, 80 + i*52, W, 52);
  }
  cx.fillStyle = '#3a2010'; cx.fillRect(0, 80, W, 5);

  // 床の穴
  cx.beginPath(); cx.ellipse(HOLE.x, HOLE.y, HOLE.rx, HOLE.ry, 0, 0, Math.PI*2);
  cx.fillStyle = '#000'; cx.fill();
  cx.strokeStyle = '#5a3010'; cx.lineWidth = 3; cx.stroke();
  st(cx, '⚠', HOLE.x, HOLE.y - 1, 18, '#FFD700', '#000');

  // 持っているとき：穴をハイライト（点滅）
  if (gd.heldIdx !== null) {
    cx.globalAlpha = 0.35 + 0.3 * Math.abs(Math.sin(stateT * 7));
    cx.beginPath(); cx.ellipse(HOLE.x, HOLE.y, HOLE.rx + 14, HOLE.ry + 10, 0, 0, Math.PI*2);
    cx.strokeStyle = '#FFD700'; cx.lineWidth = 3; cx.stroke();
    cx.globalAlpha = 1;
    // 矢印（下向き→穴）
    st(cx, '↓', HOLE.x, HOLE.y + HOLE.ry + 18, 18, '#FFD700', '#000');
  }

  // ユウカアイコン
  cx.beginPath(); cx.arc(52, 194, 26, 0, Math.PI*2);
  cx.fillStyle = '#ff8844'; cx.fill();
  cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke();
  st(cx, 'ユ', 52, 194, 17, '#fff', '#000');

  // 吹き出し（フェーズで変わる）
  const sc = gd.scenario;
  rr(cx, 84, 172, 220, 52, 8, 'rgba(255,255,255,0.93)', '#ccc', 1);
  cx.beginPath(); cx.moveTo(84, 186); cx.lineTo(64, 194); cx.lineTo(84, 202); cx.closePath();
  cx.fillStyle = 'rgba(255,255,255,0.93)'; cx.fill();
  cx.font = '11px Arial'; cx.fillStyle = '#222'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
  if (gd.heldIdx === null) {
    cx.fillText(sc.bubble1, 92, 189);
    cx.fillText(sc.bubble2, 92, 208);
  } else {
    const heldItem = gd.items[gd.heldIdx];
    cx.fillText(`${heldItem.emoji} を持った！`, 92, 189);
    cx.fillText('穴まで持っていって！', 92, 208);
  }

  // アイテムカード（持っていない間）
  if (gd.heldIdx === null) {
    drawCards(gd, cx, stateT, -1);
  } else {
    // 持っているカードだけ半透明で元の位置に残す
    drawCards(gd, cx, stateT, gd.heldIdx);
  }

  // ドラッグ中アイテムを指先に表示
  if (gd.heldIdx !== null && gd.holdPos) {
    const item = gd.items[gd.heldIdx];
    cx.font = '38px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.globalAlpha = 0.92;
    cx.fillText(item.emoji, gd.holdPos.x, gd.holdPos.y);
    cx.globalAlpha = 1;
  }
}

function drawCards(gd, cx, stateT, ghostIdx) {
  gd.items.forEach((item, i) => {
    const ix = CARD.startX + i * CARD.gap, iy = CARD.y;
    const isGhost = (i === ghostIdx);
    cx.globalAlpha = isGhost ? 0.28 : 1;

    if (item.hot && !isGhost) {
      cx.shadowColor = '#FF8800'; cx.shadowBlur = 12 + 4 * Math.sin(stateT * 5);
    }
    rr(cx, ix, iy, CARD.w, CARD.h, 10,
      item.hot ? '#210600'             : 'rgba(255,255,255,0.06)',
      item.hot ? '#FF6600'             : 'rgba(255,255,255,0.22)', 2);
    cx.shadowBlur = 0;

    if (item.hot) {
      rr(cx, ix+5, iy+5, CARD.w-10, 18, 4, '#FF3300', null);
      cx.font = 'bold 9px Arial'; cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText('★ BEST CHOICE! ★', ix + CARD.w/2, iy+14);
    }

    cx.font = `${Math.round(26 * item.scale)}px Arial`;
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(item.emoji, ix + CARD.w/2, iy + 46);
    st(cx, item.label, ix + CARD.w/2, iy + 80, 11, '#fff', '#000');
    cx.font = '9px Arial'; cx.fillStyle = '#aaa';
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(item.desc, ix + CARD.w/2, iy + 97);

    cx.globalAlpha = 1;
  });
}

function tryPlace(gd, x, y) {
  if (gd.heldIdx === null) return null;
  if (!hitHole(x, y)) return null;
  const item = gd.items[gd.heldIdx];
  const isCorrect = (gd.items.indexOf(item) === gd.scenario.correct ||
                     CHOICES.indexOf(item) === gd.scenario.correct);
  // 実際の正解判定：元のCHOICES配列の何番目か
  const origIdx = CHOICES.findIndex(c => c.label === item.label);
  if (origIdx === gd.scenario.correct) {
    spawnParts(HOLE.x, HOLE.y, '#44ff88', 22, 'burst');
    return 'win';
  }
  spawnParts(HOLE.x, HOLE.y + 20, '#ff4400', 16, 'explode');
  return 'lose';
}

export function input(gd, x, y, type) {
  // ── ドラッグ操作（スマホ：指でつかんで穴へ） ──────────────
  if (type === 'drag_start') {
    for (let i = 0; i < gd.items.length; i++) {
      if (hitCard(x, y, i)) {
        gd.heldIdx = i;
        gd.holdPos = { x, y };
        spawnParts(x, y, '#ffcc00', 8, 'burst');
        return null;
      }
    }
    return null;
  }

  if (type === 'drag' && gd.heldIdx !== null) {
    gd.holdPos = { x, y };
    return null;
  }

  if (type === 'drag_end' && gd.heldIdx !== null) {
    const res = tryPlace(gd, x, y);
    if (res) return res;
    // 穴以外で離した → キャンセル
    gd.heldIdx = null; gd.holdPos = null;
    return null;
  }

  // ── タップ操作（デスクトップ向け2タップ） ─────────────────
  if (type === 'tap') {
    if (gd.heldIdx === null) {
      for (let i = 0; i < gd.items.length; i++) {
        if (hitCard(x, y, i)) {
          gd.heldIdx = i;
          gd.holdPos = cardCenter(i);
          spawnParts(x, y, '#ffcc00', 8, 'burst');
          return null;
        }
      }
    } else {
      const res = tryPlace(gd, x, y);
      if (res) return res;
      // 穴以外タップ → キャンセル
      gd.heldIdx = null; gd.holdPos = null;
    }
  }

  return null;
}
