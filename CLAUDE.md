# tb-website — 統包先生品牌官網

> **部署（2026-10-19 起）**：Contabo + Coolify，正式網址 **https://www.mrturnkey.com.tw**，push 到 main 自動部署（後台 https://coolify.mrturnkey.com.tw）。下文提到的 Zeabur project / ID / `*.zeabur.app` 是舊機資料，**Zeabur 已於 2026-11-24 全關，一律作廢**。服務表與維運指令見母資料夾 `工具-zeabur伺服器維運/coolify.json`、`MIGRATION_STATUS_2026-10.md`。

統包先生 MR.TURNKEY 對外品牌官網。作品集用 Supabase 當 CMS，可自助新增免重部署。

## 基本資訊

- **GitHub**: `17310a3-png/tb-website`
- **Coolify app**: `tb-website`（uuid `funapzxl8oqlmojut0gcqx0k`），push 到 main 自動部署
- **本地路徑**: `Desktop/TB project/專案-官網/` ⚠️ 資料夾名跟 service name 不一致
- **生產網域**: https://mrturnkey.com.tw（www + 裸網域，HiNet DNS A 記錄 → `84.247.159.197`（Contabo），TLS 已簽）

## Stack

- **Next.js 15**（App Router、SSR/ISR）+ React 19 + **TypeScript**
- **framer-motion**：進場滾動 / 淡入 / lightbox 動畫
- **Supabase**（project `obgobetnlecbmypvfnsq`、schema `website`）當 CMS
- 部署：Coolify（Dockerfile，`output: 'standalone'`）

⚠️ 這是 TB 子系統中**唯一**用 Next.js + TS 的（其餘 8 個是 Vite+React，多為 JS）。改動時別套錯 stack 慣例。

## 資料層（website schema）

| 物件 | 用途 |
|---|---|
| `website.projects` | 作品集案場（ISR 每 1 小時重新產生一次，改資料免重部署） |
| `website.inquiries` | 官網詢問表單來信 |
| Storage bucket `website` | 作品集照片（`next.config.mjs` remotePatterns 已放行 supabase host） |

## CMS 自助更新流程（給老闆 / 非工程用）

改作品集**不需要動 code、不需要重部署**：
1. 進 Supabase → Table Editor → schema `website` → `projects` 新增/編輯一列
2. 照片上傳到 Storage bucket `website`，把公開 URL 填回該列
3. 最多 1 小時後官網自動更新（ISR revalidate）

圖片規則：Supabase 圖一律走 next/image，含 OG／JSON-LD；quality 只能 75

## 對外公開，不接 SSO

- **沒有登入**：純對外官網，不接 tb-portal SSO、不在 `hr.portal_subsystems`
- 沒有任何寫入端點（`/api/contact` 2026-12-03 已刪，預約一律走 SurveyCake）

## 主要檔案

| 路徑 | 用途 |
|---|---|
| `src/app/page.tsx` | 單頁式 landing（組裝下方各 section 元件） |
| `src/app/layout.tsx` | 全站 layout + SEO meta / JSON-LD / canonical |
| `src/app/sitemap.ts` / `robots.ts` | SEO（sitemap 已提交 Google Search Console） |
| `src/app/reviews/page.tsx` + `src/lib/reviews.ts` + `src/data/reviews.json` | **客戶評價頁**（2026-12-08 上線）：Google 商家評論合併總評分＋4～5 星精選。資料是靜態 JSON，**更新要在母資料夾跑 `node 工具-google商家管理/export-website-reviews.mjs` 再 commit 官網**（GBP token 可改商家資料，刻意不放雲端，伺服器不呼叫 API） |
| `src/lib/projects.ts` | 從 Supabase 讀 `website.projects`（作品集資料源） |
| `src/components/Hero / About / Services / Process` | landing 各段落（About 已併入原 Why 的「我們怎麼做事」5 點，2026-10-03） |
| `src/components/Portfolio / PortfolioGrid` | 作品集（橫向捲動 + lightbox） |
| `src/components/Locations` + `StoreMap.tsx` | 門市據點：左 10 店清單（點選切換）/ 右 Google 地圖（Maps JS API 深色主題 + 黃圖釘，座標寫死在 `stores.ts`；無金鑰時退回 iframe）。資料來自 `lib/stores.ts`，店名連到分店頁 |
| `src/components/Contact / Faq / Footer / Nav` | 聯絡 / 常見問題 / 頁尾 / 導航 |
| `src/components/Marquee / NumbersStrip / FloatCta / Reveal` | 跑馬燈 / 數據條 / 浮動 CTA / 進場動畫 wrapper |
| `src/app/locations/[slug]/page.tsx` + `src/lib/stores.ts` | **分店頁（10 間，2026-11-26 加北投、永康；光復店同日撤點，`/locations/guangfu` 301 轉竹北店）**（在地 SEO：`竹北室內裝修｜統包先生竹北店` 這類標題）。門市資料單一來源在 `stores.ts`（Locations 卡片 / Footer / sitemap / layout JSON-LD 都讀它）；完工案例**不綁分店**（以 slug 當種子穩定打散、每店固定 6 組、各店組合不同）。新增門市只改 `stores.ts` 一處 |
| `src/components/GoogleAds.tsx` / `ConversionLink.tsx` / `src/lib/gtag.ts` | Google Ads 全域代碼（`AW-18429852534`）+ 轉換回報：點 SurveyCake 表單鈕 / LINE CTA 時打 `send_to` 轉換標籤（2026-09-10 行銷公司投關鍵字用，可用 env `NEXT_PUBLIC_GADS_ID` / `NEXT_PUBLIC_GADS_CONVERSION_LABEL` 覆寫） |
| `src/components/GoogleTagManager.tsx` | **GTM 容器 `GTM-TFBT9HW7`**（2026-11-12 行銷顧問 c2me 提供，GA4 在 GTM 後台設，不改網站）。Ads 轉換仍由 GoogleAds.tsx 直接發，GTM 若也設 Ads 轉換會重複計算 |
| `src/components/MetaPixel.tsx` | **Meta 像素 `4678064539117234`**（2026-11-16 顧問 Sony 提供，資料集已連結企業管理平台 mr.turnkey）。PageView 全站；點預約／LINE 時 `reportConversion()` 同時送 `fbq('track','Lead')`。轉換 API（伺服器端）待顧問給 token，建議從 n8n 收 SurveyCake 填單時回傳 |
| `src/lib/attribution.ts` + `AttributionCapture.tsx` | **進站來源追蹤（公司內部用，2026-12-03）**：進頁判斷 7 類管道（Google 廣告／Meta 廣告／其他付費／社群未標記／自然搜尋／轉介／直接），30 天最後一次非直接來源存 localStorage；點 SurveyCake 預約時由 `ConversionLink` 加上 `ssn53`～`ssn56`（進站管道／來源明細／廣告活動／進站頁面）。**用題目編號不是別名**（`aka_*` 實測沒生效）；編號屬母問卷，**不可刪掉這 4 題重建**。**不送任何廣告事件、不改原轉換**（多家行銷廠商共用追蹤碼，見 `docs/DISCUSS_廣告歸因_2026-12-03.md`）。關閉：Coolify env `NEXT_PUBLIC_ATTRIBUTION=off` 後重新部署 |
| `next.config.mjs` | standalone 輸出 + Supabase 圖片 host 白名單；**作品集圖一律用 `next/image`**（2026-11-30：`<img>` 直連 Supabase 吃掉免費 cached egress 8.3GB/5GB），伺服器縮圖 AVIF/WebP、快取 30 天；新增 Supabase 圖片時不要用 `<img>` |
| `Dockerfile` | Coolify 部署 |

## 環境變數

| Key | 說明 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 專案 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable key（前端讀作品集用） |
| `SUPABASE_SERVICE_KEY` | service key（後端寫 inquiries，`sb_secret_*` 新格式） |
| `NEXT_PUBLIC_SITE_URL` | 正式網域（SEO / canonical 用），已設 `https://www.mrturnkey.com.tw` |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | 首頁門市據點的 Google 地圖（Maps JavaScript API，深色主題 + 黃色圖釘）。瀏覽器金鑰，GCP 專案 `sage-ripple-483908-m4`，referrer 限 www.mrturnkey.com.tw / mrturnkey.com.tw / localhost:3000（2026-12-03 已移除失效的 tb-website.zeabur.app），API 只開 Maps JavaScript（maps-backend）。留空會退回 iframe 內嵌地圖。 |
| `NEXT_PUBLIC_LINE_URL` | 🚫 **刻意留空、不要填**：官網一律導向 `#contact` 的 SurveyCake 預約表單（`surveycake.com/s/Ad81e`）。客戶填單後才由表單流程加入官方 LINE。若填了 lin.ee 直接加好友連結，會讓客人繞過表單 → 跳過 n8n 區域分流 + tb-cases 收單，客源資料與路由都會遺失。`FloatCta` 與 `Contact` 的 LINE 按鈕在此值為空時自動隱藏（正確行為）。 |

## 部署（auto-deploy 已通 ✓）

（Zeabur 時期紀錄，已作廢）~~曾記載「MCP 建的 service 無 webhook、push 後要手動重建」~~ → **2026-07-13 稽核實證已解除**：push 後 5 秒內自動觸發部署（實證：commit `7e9ef51` 16:33:40 → 部署 16:33:45）。現在 `git push` 即自動部署，與其他子系統相同。⚠️ 但**不是每次都觸發**：2026-10-03 連推 7 個 commit，前 5 個有建、最後 2 個「chore 重新觸發」完全沒出現在 deployment list，而且中間一次 build 因 Zeabur 抓 Google Fonts 失敗而 FAILED，結果 15 篇文章重寫在線上缺席了兩天沒人發現。**現在 push 後到 Coolify 後台該 app 的 Deployments 確認最新 commit 是 finished；沒觸發就在母資料夾跑 `node 工具-zeabur伺服器維運/deploy-coolify.mjs`**（加 `--only tb-website --yes`）。詳見母 `docs/ZEABUR_AUDIT_2026-07-13.md`。

## 開發指令

```bash
cd "專案-官網"
npm install
cp .env.local.example .env.local   # 填入 Supabase 金鑰
npm run dev      # http://localhost:3000
npm run build && npm start   # 本地跑 production build
```

## 跨子系統共用

- 共用 Supabase project `obgobetnlecbmypvfnsq`（獨立 `website` schema，不碰 hr/cases/quotation）
- `SUPABASE_SERVICE_KEY` 用全 TB 統一的 `sb_secret_*` 格式
- 品牌資產（LOGO 去背字標等）來源見母資料夾 `brand_assets/`

## 母資料夾關係

母 `TB project/.gitignore` 白名單模式自動排除本子資料夾；本 repo 有自己的 `.git/` + 自己的 GitHub remote `17310a3-png/tb-website`。
