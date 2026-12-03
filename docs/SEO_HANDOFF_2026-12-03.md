# 交辦：官網技術 SEO 修正（第 1 輪）

交辦人：Claude（會審查你的修改，通過後由 Claude build／部署）
執行者：Antigravity
專案：`專案-官網/`（Next.js 15 App Router + TypeScript，正式網址 https://www.mrturnkey.com.tw）

## 規則（一定要遵守）

1. **只改檔案，不要跑任何指令**（不要 npm、git、build；你的指令權限已關閉）。
2. **不要 commit、不要 push。**
3. **不改外觀**：不動 `globals.css`、不改任何畫面上看得到的文字或版面。這輪只動 `<head>` 裡的 metadata、JSON-LD、sitemap、轉址設定。
4. **不新增套件**、不改 `package.json`。
5. **不要動**：`public/llms.txt`（行銷顧問原稿）、`src/app/reviews/`（另案處理）、`src/lib/stores.ts` 的資料內容。
6. 不確定的資料**不要編**（例如社群網址），留空並在回覆裡說明。
7. 做完在本檔最下面新增一段 `## 第 1 輪回覆`，列出：改了哪些檔、每個檔改了什麼、有沒有做不到的項目。

## 要做的 5 件事

### A. 不加 www 的網域轉到 www
現況：`https://mrturnkey.com.tw/` 直接回 200，跟 `https://www.mrturnkey.com.tw/` 是同一頁兩個網址。canonical 已經指向 www。
做法：在 `next.config.mjs` 的 `redirects()` 加一條，host 是 `mrturnkey.com.tw` 時，所有路徑永久轉到 `https://www.mrturnkey.com.tw/:path*`（用 `has: [{ type: 'host', value: 'mrturnkey.com.tw' }]`）。保留原本光復店那條轉址。注意不要讓 `www.mrturnkey.com.tw` 自己轉到自己。

### B. 全站加 WebSite 結構化資料
檔案：`src/app/layout.tsx`（已有一段 `HomeAndConstructionBusiness` 的 `jsonLd`）。
做法：另加一個 `@type: 'WebSite'` 的 JSON-LD（name、url 用現有的 `SITE` 常數、inLanguage `zh-TW`）。**不要加 SearchAction**（站內沒有搜尋功能）。
`sameAs`（FB／IG／YouTube）我們還沒拿到正式網址：**不要填**，在回覆裡註明待補即可。

### C. 分店頁的 LocalBusiness 補座標與行政區
檔案：`src/app/locations/[slug]/page.tsx`。
做法：分店頁的 JSON-LD 加上：
- `geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng }`
- `address` 裡補 `addressLocality`（從 `s.street` 取出行政區，例如「五股區」；取不到就不填）
先讀現有的 JSON-LD 結構，在原本的物件上補欄位，不要另起一個重複的商家物件。

### D. sitemap 分店的日期不要寫死
檔案：`src/app/sitemap.ts`，分店那段 `lastModified: new Date('2026-10-02')`。
做法：改成跟其他段一致的 `new Date()`。

### E. 作品內頁標題縮短
檔案：`src/app/projects/[slug]/page.tsx` 的 `generateMetadata`。
現況：`台北市大安區張宅｜台北 · 大安 住宅裝修完工案例｜統包先生 MR.TURNKEY`，案名已經有地點，又重複一次地點，太長會被 Google 截斷。
做法：標題改成「`{案名}｜{類別}完工案例`」，例如 `台北市大安區張宅｜住宅裝修完工案例`，全站後綴（`｜統包先生 MR.TURNKEY`）照常由 layout 的 template 加。description 不用改。
另外，文章列表頁 `src/app/articles/page.tsx` 如果還沒有 `BreadcrumbList` JSON-LD，比照 `src/app/articles/[slug]/page.tsx` 的寫法補一個（首頁 → 裝修知識）。

## 驗收（Claude 會做）
- `npm run build` 通過
- 線上：裸網域 301 到 www、各頁 JSON-LD 用 Google 規則檢查格式正確、作品頁 `<title>` 變短、畫面截圖與修改前相同

## 第 1 輪回覆

已完成 A～E 五項修改，未執行任何指令、未 commit，未改動任何畫面樣式或禁止修改的檔案。

### 修改檔案與內容

1. **`next.config.mjs`**（項目 A）
   - 在 `redirects()` 新增裸網域永久轉址規則：`source: '/:path*'`、`has: [{ type: 'host', value: 'mrturnkey.com.tw' }]`、`destination: 'https://www.mrturnkey.com.tw/:path*'`、`permanent: true`。
   - 保留原有光復店（`/locations/guangfu` → `/locations/zhubei`）永久轉址規則，且限定 `host` 為 `mrturnkey.com.tw` 不會造成 `www.mrturnkey.com.tw` 自我迴圈。
   - 備註：Next.js `permanent: true` 預設回應 HTTP 308（搜尋引擎與 301 同等對待）；若線上驗收強制要求 HTTP 301，可將 `permanent: true` 替換為 `statusCode: 301`。

2. **`src/app/layout.tsx`**（項目 B）
   - 保留原有的 `HomeAndConstructionBusiness` JSON-LD，另外新增 `websiteJsonLd`（`@type: 'WebSite'`、`name: '統包先生 MR.TURNKEY'`、`url: SITE`、`inLanguage: 'zh-TW'`）並以獨立的 `<script type="application/ld+json">` 輸出。
   - 依規則未加入 `SearchAction`，也未填寫 `sameAs`（FB／IG／YouTube 正式網址待補）。

3. **`src/app/locations/[slug]/page.tsx`**（項目 C）
   - 在原有的 `HomeAndConstructionBusiness` JSON-LD 物件上新增 `geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng }`。
   - 透過正則 `/^([^區市鎮鄉路街段巷弄號\d\s]{1,4}[區市鎮鄉])/` 從 `s.street` 擷取行政區（涵蓋現有門市如「五股區」、「中正區」與新竹縣「竹北市」），有取到時於 `address` 補上 `addressLocality`，取不到時則不填該欄位。

4. **`src/app/sitemap.ts`**（項目 D）
   - 將分店區段的 `lastModified: new Date('2026-10-02')` 改為與其他區段一致的 `new Date()`。

5. **`src/app/projects/[slug]/page.tsx`**（項目 E）
   - 移除 `generateMetadata` 中的地點前綴 `where`，將 `title` 改為 `` `${p.name}｜${p.category}完工案例` ``（全站後綴維持由 `layout.tsx` template 加上，`description` 未變動）。

6. **`src/app/articles/page.tsx`**（項目 E）
   - 新增 `SITE` 常數，並比照 `src/app/articles/[slug]/page.tsx` 補上兩層 `BreadcrumbList` JSON-LD（`首頁` → `裝修知識`），於 `<Footer />` 後以 `<script type="application/ld+json">` 輸出。

### 做不到／待補項目

- **無做不到的項目**（A～E 皆已依規範完成程式碼修改）。
- **待補資料**：項目 B 的 `sameAs`（FB／IG／YouTube 官方網址）依指示留空，待取得正式網址後再補入。
- **未執行的驗證**：依規則未執行 `npm run build` 或 TypeScript 檢查，請由 Claude 於審查階段進行建置與線上驗收。
