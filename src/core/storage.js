// ─────────────────────────────────────────────────────────────
//  core/storage.js — localStorageを使ったベストスコア管理
//  ゲームロジックを一切知らない。スコア・クリア数・称号タイトルだけ扱う。
// ─────────────────────────────────────────────────────────────
const KEY = 'maid_wario_best';

/** @returns {{ score: number, clearCount: number, rankTitle: string|null }} */
export function getBest() {
  try {
    const v = localStorage.getItem(KEY);
    return v ? JSON.parse(v) : { score: 0, clearCount: 0, rankTitle: null };
  } catch {
    return { score: 0, clearCount: 0, rankTitle: null };
  }
}

/**
 * 現在のスコアが自己ベストを超えていれば保存する。
 * @returns {boolean} true = 新記録
 */
export function saveBest(score, clearCount, rankTitle) {
  const cur = getBest();
  if (score > cur.score) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ score, clearCount, rankTitle }));
    } catch { /* ストレージ満杯等、無視 */ }
    return true;
  }
  return false;
}
