// ─────────────────────────────────────────────────────────────
//  ranks.js — ランク称号テーブル
//  スコアのしきい値は MVP（3ゲーム=300pt上限）に合わせてある。
//  10ゲーム完成版になったら min の値を引き上げること。
// ─────────────────────────────────────────────────────────────
const RANKS = [
  { min: 280, title: '一流のメイド（広告を制す者）',    color: '#FFD700' },
  { min: 180, title: 'シャーレ推薦の端末番',             color: '#aaddff' },
  { min:  80, title: '見習いメイド（まあまあ）',          color: '#88ff88' },
  { min:   1, title: '広告に振り回された先生',            color: '#ffbb44' },
  { min:   0, title: 'IQ＝広告以下。カリンに切られる',   color: '#ff8888' },
];

export function getRank(score) {
  return RANKS.find(r => score >= r.min) ?? RANKS[RANKS.length - 1];
}
