'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { reportConversion } from '@/lib/gtag';
import { withAttribution } from '@/lib/attribution';

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** 轉換來源標籤，例：surveycake / line-contact / line-float */
  source: string;
  children: ReactNode;
};

/** 點擊時回報 Google Ads 轉換的 <a>；SurveyCake 連結另外帶上進站來源（ssn53～56）。連結都是 target=_blank 開新分頁，不需延遲導頁。 */
export default function ConversionLink({ source, onClick, children, ...rest }: Props) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        reportConversion(source); // 原本的 Google Ads／Meta 轉換，維持不動
        // 公司內部來源追蹤：只改 SurveyCake 連結的網址參數，不送任何廣告事件
        const a = e.currentTarget;
        const next = withAttribution(a.href);
        if (next !== a.href) a.href = next;
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
