'use client';

import { useEffect } from 'react';
import { captureAttribution } from '@/lib/attribution';

/** 進頁時記下客人的進站來源（只存在客人瀏覽器，不送任何廣告平台）。見 src/lib/attribution.ts */
export default function AttributionCapture() {
  useEffect(() => { captureAttribution(); }, []);
  return null;
}
