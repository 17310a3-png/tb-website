import type { Metadata, Viewport } from 'next';
import { Noto_Sans_TC } from 'next/font/google';
import localFont from 'next/font/local';
import MotionProvider from '@/components/MotionProvider';
import AttributionCapture from '@/components/AttributionCapture';
import GoogleAds from '@/components/GoogleAds';
import MetaPixel from '@/components/MetaPixel';
import GoogleTagManager, { GoogleTagManagerNoScript } from '@/components/GoogleTagManager';
import { STORES, storePath } from '@/lib/stores';
import './globals.css';

const notoSansTC = Noto_Sans_TC({
  weight: ['300', '400', '500', '700', '900'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-noto-tc',
});

const bebasNeue = localFont({
  src: '../fonts/BebasNeue-Regular.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-bebas',
});

const barlowCondensed = localFont({
  src: [
    { path: '../fonts/BarlowCondensed-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/BarlowCondensed-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/BarlowCondensed-700.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/BarlowCondensed-800.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-barlow',
});

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mrturnkey.com.tw';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: '統包先生 MR.TURNKEY｜室內裝修・室內設計・舊屋翻新統包',
    template: '%s｜統包先生 MR.TURNKEY',
  },
  description:
    `統包先生承接室內裝修、室內設計、新成屋裝修、舊屋翻新與商業空間的全室統包。水電、木作、泥作、衛浴、廚具、鋁窗、地板由同一窗口負責。雙北、桃園、新竹、台中、台南共 ${STORES.length} 間門市。`,
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/assets/favicon.ico', sizes: 'any' },
      { url: '/assets/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/assets/favicon-16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: '/assets/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_TW',
    siteName: '統包先生 MR.TURNKEY',
    title: '統包先生 MR.TURNKEY｜室內裝修・室內設計・舊屋翻新統包',
    description:
      '室內裝修整合服務品牌。整合設計、工程發包、施工管理與售後服務，用透明流程把複雜的裝修，變成更清楚、更安心的體驗。',
    url: '/',
    images: [{ url: '/assets/og-image.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '統包先生 MR.TURNKEY｜室內裝修・室內設計・舊屋翻新統包',
    description: '室內裝修整合服務品牌。透明流程、專業分工、安心交付。',
    images: ['/assets/og-image.jpg'],
  },
  verification: {
    google: 'FsJqkETDMlGZNGcLd-bLi9GKg0f0ZUGmroBQ1-Wog5o',
  },
};

export const viewport: Viewport = {
  themeColor: '#1C1B1B',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: '統包先生 MR.TURNKEY',
  description: '住宅裝修整合服務品牌，整合設計、工程發包、施工管理與售後服務。',
  url: SITE,
  logo: `${SITE}/assets/logo/mark-white.png`,
  // 官方社群（2026-12-03 用戶提供；FB 網址去掉 ?locale 參數）
  sameAs: [
    'https://www.facebook.com/p/%E7%B5%B1%E5%8C%85%E5%85%88%E7%94%9F-100071518193413/',
    'https://www.instagram.com/mr.turnkey/',
    'https://www.youtube.com/@%E7%B5%B1%E5%8C%85%E5%85%88%E7%94%9F',
  ],
  image: `${SITE}/assets/og-image.jpg`,
  priceRange: '$$',
  areaServed: ['台北市', '新北市', '桃園市', '新竹市', '新竹縣', '台中市', '台南市'],
  knowsAbout: ['室內裝修', '室內設計', '裝潢', '新成屋裝修', '舊屋翻新', '商業空間', '預售屋客變', '工程發包管理', '水電工程', '木作工程', '泥作磁磚', '油漆', '鋁窗隔音窗', '衛浴翻新', '廚具更換', '木地板', '拆除清運', '軟裝'],
  department: STORES.map((s) => ({ '@type': 'HomeAndConstructionBusiness', name: `統包先生 ${s.name}`, url: `${SITE}${storePath(s.slug)}`, address: { '@type': 'PostalAddress', addressCountry: 'TW', addressRegion: s.region, streetAddress: s.street } })),

};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '統包先生 MR.TURNKEY',
  url: SITE,
  inLanguage: 'zh-TW',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW" className={`${notoSansTC.variable} ${bebasNeue.variable} ${barlowCondensed.variable}`}>
      <body>
        <GoogleTagManagerNoScript />
        <a href="#main" className="skip-link">跳到主要內容</a>
        <MotionProvider>{children}</MotionProvider>
        <AttributionCapture />
        <GoogleTagManager />
        <GoogleAds />
        <MetaPixel />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </body>
    </html>
  );
}
