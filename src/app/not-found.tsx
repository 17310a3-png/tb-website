import type { Metadata } from 'next';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: '找不到這個頁面',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main" className="pp" style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="pp-head" style={{ marginBottom: 0 }}>
          <div className="eyebrow">
            <span className="eyebrow-text">404 NOT FOUND</span>
          </div>
          <h1 className="pp-title">找不到這個頁面</h1>
          <p className="section-body" style={{ marginBottom: 36 }}>
            這個網址可能已經調整或不存在。你可以回到首頁瀏覽服務與完工案例，或直接預約諮詢。
          </p>
          <div className="hero-actions">
            <a href="/" className="btn-yellow">回首頁</a>
            <a href="/#contact" className="btn-outline">預約諮詢</a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
