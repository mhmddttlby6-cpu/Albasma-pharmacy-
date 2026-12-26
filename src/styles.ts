export const MACOM_STYLES = `
  :root {
    --brand-green: #58b927;
    --brand-green-dark: #45991b;
    --brand-green-soft: #eef9e8;
    --brand-red: #dc2626;
    --surface: #ffffff;
    --surface-muted: #f6f8f7;
    --ink: #1e293b;
    --muted: #64748b;
    --line: #e5e7eb;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #fff; color: var(--ink); }
  .macom-shell { min-height: 100vh; display: flex; flex-direction: column; padding-bottom: 72px; }
  @media (min-width: 900px) {
    .macom-shell { padding-bottom: 0; }
    .macom-mobile-bar { display: none !important; }
  }
  .macom-container { width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 14px; }
  .macom-header {
    position: sticky; top: 0; z-index: 50; background: #fff;
    border-bottom: 1px solid var(--line); box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  }
  .macom-header-grid {
    display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; min-height: 68px; gap: 10px;
  }
  .macom-trust-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 14px 0 22px; }
  .macom-trust-card {
    background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px 10px;
    text-align: center; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
  }
  .macom-section-banner {
    border-radius: 14px; border: 2px solid var(--brand-green);
    background: linear-gradient(90deg, #e9f8e3 0%, #f7fcf5 50%, #e9f8e3 100%);
    padding: 16px 20px; display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 12px; cursor: pointer;
  }
  .macom-section-strip {
    background: var(--brand-green); color: #fff; border-radius: 10px; padding: 10px 16px;
    font-weight: 900; font-size: 16px; display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 12px; cursor: pointer;
  }
  .macom-products-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  @media (min-width: 768px) { .macom-products-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; } }
  @media (min-width: 1080px) { .macom-products-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; } }
  .macom-card {
    background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px;
    display: flex; flex-direction: column; justify-content: space-between; gap: 10px; position: relative;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .macom-card:hover { border-color: var(--brand-green); box-shadow: 0 10px 24px rgba(88, 185, 39, 0.12); }
  .macom-card-media {
    position: relative; height: 165px; border-radius: 10px; background: #fff;
    display: flex; align-items: center; justify-content: center; padding: 8px; cursor: pointer;
  }
  .macom-card-media img { width: 100%; height: 100%; object-fit: contain; }
  .macom-add-btn {
    width: 100%; background: #fff; color: var(--brand-green-dark); border: 1.5px solid var(--brand-green);
    border-radius: 10px; padding: 9px 12px; font-weight: 800; font-size: 13px; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    transition: background 0.18s ease, color 0.18s ease;
  }
  .macom-add-btn:hover:not(:disabled), .macom-add-btn.added { background: var(--brand-green); color: #fff; }
  .macom-filter-btn {
    background: var(--brand-green); color: #fff; border: none; border-radius: 10px;
    padding: 10px 18px; font-weight: 800; font-size: 14px; cursor: pointer;
    display: inline-flex; align-items: center; gap: 8px;
  }
  .macom-drawer-backdrop {
    position: fixed; inset: 0; background: rgba(15, 23, 42, 0.52); z-index: 85;
    display: flex; justify-content: flex-end;
  }
  .macom-drawer {
    width: min(380px, 92vw); height: 100%; background: #fff; padding: 20px 18px;
    overflow-y: auto; display: flex; flex-direction: column; gap: 16px;
  }
  .macom-float-stack {
    position: fixed; left: 14px; bottom: 84px; z-index: 70;
    display: flex; flex-direction: column; gap: 10px; align-items: center;
  }
  @media (min-width: 900px) { .macom-float-stack { bottom: 24px; } }
  .macom-mobile-bar {
    position: fixed; bottom: 0; left: 0; right: 0; background: #fff; border-top: 1px solid var(--line);
    display: grid; grid-template-columns: repeat(5, 1fr); padding: 6px 4px; z-index: 65;
  }
  .macom-modal-backdrop {
    position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65); z-index: 90;
    display: flex; align-items: center; justify-content: center; padding: 14px;
  }
  .macom-modal-card {
    background: #fff; border-radius: 18px; padding: 20px; max-width: 680px; width: 100%;
    max-height: 90vh; overflow-y: auto;
  }
`;
