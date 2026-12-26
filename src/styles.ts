export const MACOM_STYLES = `
  :root {
    --brand-green: #58b927;
    --brand-green-dark: #3f9616;
    --brand-green-soft: #eef9e8;
    --brand-red: #dc2626;
    --surface: #ffffff;
    --surface-muted: #f6f8f7;
    --ink: #0f172a;
    --muted: #475569;
    --line: #e2e8f0;
  }

  * {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
  }

  html, body {
    margin: 0;
    padding: 0;
    font-family: 'Cairo', 'Tajawal', system-ui, -apple-system, sans-serif;
    background: #f8fafc;
    color: var(--ink);
    line-height: 1.55;
    overflow-x: hidden;
  }

  button, input, textarea, select {
    font-family: inherit;
  }

  .macom-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    padding-bottom: 84px;
    background: linear-gradient(180deg, #f4fbf0 0%, #ffffff 260px);
  }

  @media (min-width: 900px) {
    .macom-shell {
      padding-bottom: 24px;
    }
    .macom-mobile-bar {
      display: none !important;
    }
  }

  .macom-container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 14px;
  }

  /* الهيدر */
  .macom-header {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--line);
    box-shadow: 0 4px 18px rgba(15, 23, 42, 0.06);
  }

  .macom-header-grid {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    min-height: 68px;
    gap: 10px;
  }

  .macom-icon-btn {
    position: relative;
    background: #f8fafc;
    border: 1px solid var(--line);
    border-radius: 12px;
    width: 40px;
    height: 40px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--ink);
    transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
  }

  .macom-icon-btn:hover {
    background: var(--brand-green-soft);
    border-color: var(--brand-green);
    transform: translateY(-1px);
  }

  .macom-brand-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: 14px;
    background: var(--brand-green-soft);
    border: 1px solid rgba(88, 185, 39, 0.28);
    cursor: pointer;
    transition: box-shadow 0.18s ease;
  }

  .macom-brand-pill:hover {
    box-shadow: 0 6px 16px rgba(88, 185, 39, 0.16);
  }

  /* بطاقات الثقة */
  .macom-trust-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin: 16px 0 24px;
  }

  .macom-trust-card {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 14px 10px;
    text-align: center;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
    transition: transform 0.2s ease, border-color 0.2s ease;
  }

  .macom-trust-card:hover {
    transform: translateY(-2px);
    border-color: rgba(88, 185, 39, 0.5);
  }

  /* أشرطة الأقسام */
  .macom-section-banner {
    border-radius: 16px;
    border: 1.5px solid rgba(88, 185, 39, 0.45);
    background: linear-gradient(110deg, #e5f6dc 0%, #f7fcf4 55%, #dcf2d0 100%);
    padding: 15px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(88, 185, 39, 0.08);
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }

  .macom-section-banner:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 22px rgba(88, 185, 39, 0.14);
  }

  .macom-section-strip {
    background: linear-gradient(90deg, var(--brand-green-dark) 0%, var(--brand-green) 100%);
    color: #fff;
    border-radius: 12px;
    padding: 11px 16px;
    font-weight: 900;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(63, 150, 22, 0.22);
  }

  /* شبكة المنتجات */
  .macom-products-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  @media (min-width: 768px) {
    .macom-products-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
  }

  @media (min-width: 1080px) {
    .macom-products-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px;
    }
  }

  .macom-card {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 10px;
    position: relative;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .macom-card:hover {
    transform: translateY(-2px);
    border-color: var(--brand-green);
    box-shadow: 0 12px 24px rgba(88, 185, 39, 0.14);
  }

  .macom-card-media {
    position: relative;
    height: 160px;
    border-radius: 12px;
    background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    cursor: pointer;
    overflow: hidden;
  }

  .macom-card-media img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .macom-add-btn {
    width: 100%;
    background: #fff;
    color: var(--brand-green-dark);
    border: 1.5px solid var(--brand-green);
    border-radius: 12px;
    padding: 9px 12px;
    font-weight: 800;
    font-size: 13px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: background 0.18s ease, color 0.18s ease, transform 0.14s ease;
  }

  .macom-add-btn:active {
    transform: scale(0.98);
  }

  .macom-add-btn:hover:not(:disabled),
  .macom-add-btn.added {
    background: linear-gradient(90deg, var(--brand-green-dark) 0%, var(--brand-green) 100%);
    color: #fff;
    border-color: transparent;
  }

  .macom-filter-btn {
    background: linear-gradient(90deg, var(--brand-green-dark) 0%, var(--brand-green) 100%);
    color: #fff;
    border: none;
    border-radius: 12px;
    padding: 10px 18px;
    font-weight: 800;
    font-size: 14px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 6px 16px rgba(63, 150, 22, 0.24);
    transition: transform 0.16s ease, box-shadow 0.16s ease;
  }

  .macom-filter-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 20px rgba(63, 150, 22, 0.3);
  }

  /* القوائم الجانبية والبحث */
  .macom-drawer-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.56);
    backdrop-filter: blur(3px);
    z-index: 85;
    display: flex;
    justify-content: flex-end;
  }

  .macom-drawer {
    width: min(390px, 92vw);
    height: 100%;
    background: #fff;
    padding: 20px 18px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-shadow: -12px 0 32px rgba(15, 23, 42, 0.18);
  }

  /* الأزرار العائمة بدون تراكب مع الفوتر */
  .macom-float-stack {
    position: fixed;
    left: 14px;
    bottom: 84px;
    z-index: 70;
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: center;
  }

  @media (min-width: 900px) {
    .macom-float-stack {
      bottom: 24px;
    }
  }

  .macom-float-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 2px solid #fff;
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 10px 22px rgba(15, 23, 42, 0.22);
    transition: transform 0.18s ease;
  }

  .macom-float-btn:hover {
    transform: translateY(-2px) scale(1.04);
  }

  /* شريط الجوال السفلي */
  .macom-mobile-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(10px);
    border-top: 1px solid var(--line);
    box-shadow: 0 -6px 20px rgba(15, 23, 42, 0.06);
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    padding: 6px 4px;
    z-index: 75;
  }

  .macom-footer {
    background: linear-gradient(180deg, #f8fafc 0%, #eef6ea 100%);
    border-top: 2px solid var(--brand-green);
    padding: 28px 0 96px;
    margin-top: 32px;
  }

  @media (min-width: 900px) {
    .macom-footer {
      padding: 32px 0 36px;
    }
  }

  .macom-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(3px);
    z-index: 90;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px;
  }

  .macom-modal-card {
    background: #fff;
    border-radius: 20px;
    padding: 20px;
    max-width: 680px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 24px 48px rgba(15, 23, 42, 0.25);
  }
`;
