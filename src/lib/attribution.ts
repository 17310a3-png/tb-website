/**
 * 進站來源追蹤（公司內部用，2026-12-03）
 *
 * 目的：每筆 SurveyCake 預約單帶上「客人從哪來」，經 n8n 進案件總表，分清 SEO 與各家廣告的成果。
 * 硬規則：只記在公司自己的系統，**不送任何事件到 Google Ads／Meta／GTM**，也不改原本的轉換回報。
 *   （公司同時有多家行銷廠商共用官網追蹤碼，見 docs/DISCUSS_廣告歸因_2026-12-03.md）
 *
 * 規則：30 天內「最後一次非直接進站」（Last Non-Direct）。直接進站不會蓋掉先前記錄的搜尋／廣告來源。
 * 不存 gclid／fbclid 原值、不存完整 referrer 網址（只存網域）、不存 IP。
 *
 * 帶進 SurveyCake 的參數用「題目編號」ssnXX（別名 aka_* 實測沒生效）。編號是母問卷內部編號，
 * **不能刪掉這 4 題再重建**，重建後編號會變、追蹤就失效。
 */

export const ATTRIBUTION_ENABLED = process.env.NEXT_PUBLIC_ATTRIBUTION !== 'off';

/** SurveyCake 母問卷的隱藏題編號（2026-12-03 用問卷網址產生器範本確認，r93Bo 實測帶入成功） */
const SSN = { ch: 'ssn53', src: 'ssn54', cmp: 'ssn55', lp: 'ssn56' } as const;

const KEY = 'tb_attr_v1';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type Channel =
  | 'google_ads'
  | 'meta_ads'
  | 'other_paid'
  | 'social_untagged'
  | 'organic_search'
  | 'referral'
  | 'direct';

export type Attribution = { ch: Channel; src: string; cmp: string; lp: string; ts: number };

const PAID_MEDIUM = /^(cpc|ppc|paid|ads?|cpm|display|paidsocial|paid_social|paid-social)$/i;
const META_SOURCE = /(^|[^a-z])(fb|facebook|ig|instagram|meta)([^a-z]|$)/i;
const SOCIAL_HOST = /(^|\.)(facebook\.com|instagram\.com|threads\.net|line\.me|messenger\.com|t\.co|x\.com|twitter\.com|youtube\.com|tiktok\.com)$/i;
const SEARCH_HOST = /(^|\.)(google\.[a-z.]+|bing\.com|yahoo\.com|search\.yahoo\.[a-z.]+|duckduckgo\.com|ecosia\.org|baidu\.com|naver\.com)$/i;

const clip = (s: string, n: number) => s.slice(0, n);
const host = (u: string) => {
  try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; }
};

/** 依網址參數與 referrer 判斷管道（由上往下，中第一條就停）。純函式，方便測試。 */
export function classify(search: string, referrer: string, siteHost: string, pathname: string): Omit<Attribution, 'ts'> {
  const q = new URLSearchParams(search);
  const us = (q.get('utm_source') || '').trim();
  const um = (q.get('utm_medium') || '').trim();
  const uc = (q.get('utm_campaign') || '').trim();
  const ref = host(referrer);
  const internal = !!ref && (ref === siteHost.replace(/^www\./, '') || ref.endsWith('.' + siteHost.replace(/^www\./, '')));
  const src = clip(us ? `${us}${um ? '/' + um : ''}` : internal ? '' : ref, 60);
  const base = { src, cmp: clip(uc, 80), lp: clip(pathname || '/', 80) };

  if (q.has('gclid') || q.has('gbraid') || q.has('wbraid') || (/google/i.test(us) && PAID_MEDIUM.test(um))) return { ch: 'google_ads', ...base };
  if (META_SOURCE.test(us) && (PAID_MEDIUM.test(um) || !!uc)) return { ch: 'meta_ads', ...base };
  if (PAID_MEDIUM.test(um)) return { ch: 'other_paid', ...base };
  if (q.has('fbclid') || (ref && SOCIAL_HOST.test(ref))) return { ch: 'social_untagged', ...base, src: src || 'fbclid' };
  if (ref && !internal && SEARCH_HOST.test(ref)) return { ch: 'organic_search', ...base };
  if (ref && !internal) return { ch: 'referral', ...base };
  return { ch: 'direct', ...base };
}

function read(): Attribution | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const a = JSON.parse(raw) as Attribution;
    return Date.now() - a.ts < TTL_MS ? a : null;
  } catch { return null; }
}

/** 每次進頁時呼叫：站內換頁不算新來源；直接進站不蓋掉 30 天內的非直接來源。 */
export function captureAttribution(): void {
  if (!ATTRIBUTION_ENABLED || typeof window === 'undefined') return;
  try {
    const { search, pathname, hostname } = window.location;
    const now = classify(search, document.referrer, hostname, pathname);
    const prev = read();
    const ref = host(document.referrer);
    const site = hostname.replace(/^www\./, '');
    const internalNav = !!ref && (ref === site || ref.endsWith('.' + site)) && !search.includes('utm_') && !/[?&](gclid|gbraid|wbraid|fbclid)=/.test(search);
    if (internalNav) return; // 站內點來點去，不是新的進站
    if (now.ch === 'direct' && prev && prev.ch !== 'direct') return; // 保留先前的搜尋／廣告來源
    window.localStorage.setItem(KEY, JSON.stringify({ ...now, ts: Date.now() }));
  } catch { /* 無痕模式或被擋 storage：不影響網站 */ }
}

/** 點預約時：把來源加到 SurveyCake 網址後面。不是 SurveyCake 的連結原樣回傳。 */
export function withAttribution(href: string): string {
  if (!ATTRIBUTION_ENABLED || typeof window === 'undefined') return href;
  try {
    const u = new URL(href);
    if (!/(^|\.)surveycake\.com$/i.test(u.hostname)) return href;
    const a = read();
    if (!a) return href;
    u.searchParams.set(SSN.ch, a.ch);
    if (a.src) u.searchParams.set(SSN.src, a.src);
    if (a.cmp) u.searchParams.set(SSN.cmp, a.cmp);
    if (a.lp) u.searchParams.set(SSN.lp, a.lp);
    return u.toString();
  } catch { return href; }
}
