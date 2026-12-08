const SERVICE_LINKS = ['舊屋翻新', '新成屋裝修', '商業空間', '預售屋客變', '工程發包管理', '完工驗收售後'];
const BRAND_LINKS: [string, string][] = [
  ['/#about', '關於統包先生'],
  ['/#process', '服務流程'],
  ['/#portfolio', '作品案例'],
  ['/reviews', '客戶評價'],
  ['/#locations', '門市據點'],
  ['/articles', '裝修知識'],
  ['/#faq', '常見問題'],
];
import { STORES, storePath } from '@/lib/stores';

export default function Footer() {
  return (
    <footer>
      <div className="footer-top">
        <div>
          <div className="footer-logo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/logo/mark-white.png" alt="統包先生" className="footer-logo-img" width={300} height={300} loading="lazy" />
            <div className="footer-logo-text">
              <span className="footer-brand-cn">統包先生</span>
              <span className="footer-brand-en">MR.TURNKEY</span>
            </div>
          </div>
          <p className="footer-tagline">住宅裝修整合服務品牌。透明流程、專業分工、安心交付。從設計、工程到監工，讓裝修更簡單。</p>
          <div className="footer-service-tags">
            <div className="footer-tag">舊屋翻新</div>
            <div className="footer-tag">商業空間</div>
            <div className="footer-tag">室內裝修</div>
          </div>
        </div>
        <div>
          <div className="footer-col-title">服務項目</div>
          <ul className="footer-links">
            {SERVICE_LINKS.map((s) => <li key={s}><a href="/#services">{s}</a></li>)}
          </ul>
        </div>
        <div>
          <div className="footer-col-title">品牌資訊</div>
          <ul className="footer-links">
            {BRAND_LINKS.map(([href, label]) => <li key={label}><a href={href}>{label}</a></li>)}
          </ul>
        </div>
        <div>
          <div className="footer-col-title">服務據點</div>
          <ul className="footer-links">
            {STORES.map((s) => <li key={s.slug}><a href={storePath(s.slug)}>{s.name}</a></li>)}
          </ul>
          <div style={{ marginTop: 20, padding: 14, background: 'var(--yellow-faint)', border: '1px solid rgba(249,185,27,0.15)' }}>
            <div style={{ fontFamily: "var(--font-barlow),'Barlow Condensed',sans-serif", fontSize: '0.68rem', color: 'var(--yellow)', letterSpacing: '0.25em', marginBottom: 6 }}>CONTACT</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--gray)' }}><a href="/#contact">線上預約諮詢</a><br />總部電話 <a href="tel:+886222852225">02-2285-2225</a></div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-copy">© 2026 統包先生 MR.TURNKEY. All Rights Reserved.</div>
        <div className="footer-copy">室內裝修 · 室內設計 · 新成屋裝修 · 舊屋翻新 · 商業空間 · 水電 · 木作 · 泥作 · 衛浴 · 廚具 · 鋁窗 · 地板</div>
      </div>
    </footer>
  );
}
