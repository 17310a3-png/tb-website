/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // 裸網域永久轉到 www；光復店 2026-11 撤點：舊分店頁永久轉到竹北店（保留搜尋排名與外部連結）
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'mrturnkey.com.tw' }],
        destination: 'https://www.mrturnkey.com.tw/:path*',
        permanent: true,
      },
      { source: '/locations/guangfu', destination: '/locations/zhubei', permanent: true },
    ];
  },
  images: {
    // 作品集圖由本站伺服器縮圖＋快取 30 天，不讓訪客直連 Supabase（2026-11 cached egress 超量）
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000,
    qualities: [75],
    deviceSizes: [640, 828, 1080, 1200, 1600, 1920],
    imageSizes: [96, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'obgobetnlecbmypvfnsq.supabase.co',
        pathname: '/storage/v1/object/public/website/**',
      },
    ],
  },
};

export default nextConfig;
