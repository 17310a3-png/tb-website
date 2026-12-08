/** Google 商家評論 → /reviews「客戶評價」頁
 *
 *  - 資料來源：Google 商家檔案（GBP）API，turnkey193 擁有的分店（五股、板橋、龜山、竹北、北投、永康）
 *  - **官網伺服器不呼叫 API**：GBP token 有改商家資料的權限，不放雲端。改由本機跑
 *    `node 工具-google商家管理/export-website-reviews.mjs` 產生 `src/data/reviews.json`，commit 後部署（2026-12-08）
 *  - 多個商家合併成一個總評分（以評論數加權）：老闆不要評論分店（2026-10-02），頁面不標示來自哪間店
 *  - 精選只放 4～5 星且有文字的評論，總評分包含全部評論，頁面上要寫清楚
 */
import raw from '@/data/reviews.json';

export type GoogleReview = {
  id: string;
  rating: number;
  text: string;
  author: string;
  authorPhoto: string | null;
  publishTime: string;
};

export type ReviewSummary = {
  /** 資料匯出日 YYYY-MM-DD */
  updated: string;
  /** 合併總評分，一位小數 */
  rating: number;
  /** 合併總評論數 */
  count: number;
  /** 主商家（五股）的 Google 地圖連結 */
  mapsUrl: string | null;
  /** 精選（4~5 星、有文字），新到舊 */
  featured: GoogleReview[];
};

const DATA = raw as ReviewSummary;

/** 沒有資料 → null（頁面 404，不對外顯示半成品） */
export function getGoogleReviews(): ReviewSummary | null {
  return DATA.count > 0 ? DATA : null;
}
