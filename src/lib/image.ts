const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mrturnkey.com.tw').replace(/\/$/, '');

/** 將圖片網址轉成經本站 /_next/image 壓縮快取的完整網址（供 OG／Twitter／JSON-LD 共用，避免爬蟲直連 Supabase） */
export function nextImageUrl(src: string, width = 1200): string {
  return `${SITE}/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}
