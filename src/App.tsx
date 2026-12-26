import React, { useEffect, useMemo, useState } from 'react';
import { PHARMACY_CONFIG } from '../config';
import logoImg from '../logo.png';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  inStock: boolean;
  image?: string;
  unit?: string;
  featured?: boolean;
}

interface CartItem {
  product: Product;
  quantity: number;
}

const IconCart = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const IconSearch = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const IconSpark = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.6 6.8L22 11.4l-7.4 2.6L12 22l-2.6-8L2 11.4l7.4-2.6L12 2z" />
  </svg>
);

const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const IconMinus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M5 12h14" />
  </svg>
);

const IconClose = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const IconPill = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
    <path d="m8.5 8.5 7 7" />
  </svg>
);

const IconWhatsApp = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.07 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.85 11.85 0 0 0 5.77 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.46-8.44ZM12.08 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.84 9.84 0 0 1-1.51-5.26c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.81 9.81 0 0 1 2.89 6.98c0 5.44-4.43 9.87-9.87 9.87Zm5.41-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.08 2.9 1.23 3.1c.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

const STYLES = `
  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulseGlow {
    0%, 100% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.45); }
    50% { box-shadow: 0 0 0 10px rgba(37, 211, 102, 0); }
  }
  .albasma-card {
    animation: fadeSlideUp 0.28s ease both;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  }
  .albasma-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 24px rgba(11, 122, 158, 0.14);
  }
  .albasma-btn {
    transition: transform 0.14s ease, opacity 0.18s ease, background-color 0.18s ease;
  }
  .albasma-btn:active {
    transform: scale(0.96);
  }
  .albasma-scroll::-webkit-scrollbar {
    display: none;
  }
  .albasma-whatsapp-fab {
    animation: pulseGlow 2.4s infinite;
  }
`;

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as any).__albasmaToastTimer);
    (window as any).__albasmaToastTimer = window.setTimeout(() => setToast(null), 1800);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(PHARMACY_CONFIG.appsScriptExecUrl);
        if (!res.ok) throw new Error('تعذر جلب المنتجات من الجدول');
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : data.products || [];

        const normalized: Product[] = rawList
          .filter((item: any) => item && item.name)
          .map((item: any, idx: number) => ({
            id: String(item.id || idx + 1),
            name: String(item.name || '').trim(),
            category: String(item.category || 'أخرى').trim(),
            price: Number(item.price || 0),
            oldPrice:
              item.oldPrice !== undefined && item.oldPrice !== ''
                ? Number(item.oldPrice)
                : item.old_price !== undefined && item.old_price !== ''
                ? Number(item.old_price)
                : undefined,
            inStock:
              typeof item.inStock === 'boolean'
                ? item.inStock
                : String(item.stock ?? 'متوفر').trim() === 'متوفر',
            image: item.image ? String(item.image).trim() : '',
            unit: item.unit ? String(item.unit).trim() : '',
            featured:
              typeof item.featured === 'boolean'
                ? item.featured
                : String(item.featured).toUpperCase() === 'TRUE',
          }));

        setProducts(normalized);
      } catch (err: any) {
        setError(err.message || 'حدث خطأ أثناء تحميل المنتجات');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === 'الكل' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const addToCart = (product: Product) => {
    if (!product.inStock) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    triggerToast(`تمت إضافة "${product.name}" إلى السلة`);
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const sendWhatsAppOrder = () => {
    if (cart.length === 0) return;
    const lines = cart.map(
      (i) =>
        `• ${i.product.name} (${i.quantity} × ${i.product.price.toFixed(2)} د.ل) = ${(
          i.quantity * i.product.price
        ).toFixed(2)} د.ل`
    );
    const message = `مرحباً ${PHARMACY_CONFIG.name}، أود طلب المنتجات التالية:\n\n${lines.join(
      '\n'
    )}\n\nالإجمالي: ${cartTotal.toFixed(2)} د.ل`;
    const url = `https://wa.me/${PHARMACY_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, '_blank');
  };

  const primary = PHARMACY_CONFIG.theme?.primary || '#0B7A9E';
  const accent = PHARMACY_CONFIG.theme?.accent || '#2EA44F';
  const surface = PHARMACY_CONFIG.theme?.surface || '#F4F7F9';

  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: `linear-gradient(180deg, ${surface} 0%, #eaf1f5 100%)`,
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        color: '#0f172a',
        paddingBottom: '104px',
      }}
    >
      <style>{STYLES}</style>

      {/* الهيدر الزجاجي */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: `linear-gradient(135deg, ${primary} 0%, #075985 100%)`,
          color: '#fff',
          padding: '14px 16px 16px',
          boxShadow: '0 6px 20px rgba(7, 89, 133, 0.25)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px',
        }}
      >
        <div
          style={{
            maxWidth: '1040px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {PHARMACY_CONFIG.logoUrl && (
              <img
                src={PHARMACY_CONFIG.logoUrl}
                alt={PHARMACY_CONFIG.name}
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  objectFit: 'cover',
                  backgroundColor: '#fff',
                  border: '2px solid rgba(255,255,255,0.6)',
                }}
              />
            )}
            <div>
              <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 800, letterSpacing: '-0.2px' }}>
                {PHARMACY_CONFIG.name}
              </h1>
              <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>
                تحديث مباشر • طلب سريع عبر واتساب
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="albasma-btn"
            style={{
              backgroundColor: accent,
              color: '#fff',
              border: 'none',
              borderRadius: '14px',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
            }}
          >
            <IconCart />
            <span>السلة</span>
            {cartCount > 0 && (
              <span
                style={{
                  backgroundColor: '#fff',
                  color: '#0f172a',
                  borderRadius: '999px',
                  padding: '2px 8px',
                  fontSize: '12px',
                  fontWeight: 900,
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* شريط البحث */}
        <div style={{ maxWidth: '1040px', margin: '12px auto 0', position: 'relative' }}>
          <span
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#64748b',
              display: 'flex',
            }}
          >
            <IconSearch />
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن دواء، حليب، عناية، فيتامينات..."
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '11px 42px 11px 14px',
              borderRadius: '14px',
              border: 'none',
              fontSize: '14px',
              backgroundColor: '#fff',
              color: '#0f172a',
              outline: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          />
        </div>
      </header>

      <main style={{ maxWidth: '1040px', margin: '0 auto', padding: '16px 14px' }}>
        {/* بانر العروض المميزة */}
        {featuredProducts.length > 0 && (
          <section style={{ marginBottom: '20px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                marginBottom: '10px',
                color: '#0f172a',
              }}
            >
              <span style={{ color: '#e11d48', display: 'flex' }}>
                <IconSpark />
              </span>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>عروض مختارة</h2>
            </div>

            <div
              className="albasma-scroll"
              style={{
                display: 'flex',
                gap: '12px',
                overflowX: 'auto',
                paddingBottom: '6px',
              }}
            >
              {featuredProducts.map((p) => (
                <div
                  key={`feat-${p.id}`}
                  className="albasma-card"
                  style={{
                    minWidth: '245px',
                    background: 'linear-gradient(145deg, #ffffff 0%, #f0f9ff 100%)',
                    borderRadius: '18px',
                    padding: '14px',
                    border: `1px solid ${primary}33`,
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 800,
                        color: '#fff',
                        backgroundColor: '#e11d48',
                        padding: '3px 9px',
                        borderRadius: '999px',
                        marginBottom: '8px',
                      }}
                    >
                      <IconSpark />
                      <span>عرض خاص</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '4px' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '10px' }}>
                      {p.category} {p.unit ? `• ${p.unit}` : ''}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 900, color: primary, fontSize: '16px' }}>
                        {p.price.toFixed(2)} د.ل
                      </span>
                      {p.oldPrice && (
                        <span
                          style={{
                            textDecoration: 'line-through',
                            color: '#94a3b8',
                            fontSize: '12px',
                            marginRight: '6px',
                          }}
                        >
                          {p.oldPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <button
                      disabled={!p.inStock}
                      onClick={() => addToCart(p)}
                      className="albasma-btn"
                      style={{
                        backgroundColor: p.inStock ? accent : '#cbd5e1',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '10px',
                        padding: '7px 12px',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: p.inStock ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {p.inStock ? 'أضف' : 'نفذ'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* شريط الفئات */}
        <div
          className="albasma-scroll"
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '10px',
            marginBottom: '12px',
          }}
        >
          {(PHARMACY_CONFIG.categories || ['الكل']).map((cat: string) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className="albasma-btn"
                style={{
                  whiteSpace: 'nowrap',
                  padding: '9px 15px',
                  borderRadius: '999px',
                  border: active ? 'none' : '1px solid #cbd5e1',
                  backgroundColor: active ? primary : '#fff',
                  color: active ? '#fff' : '#334155',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: active ? `0 4px 12px ${primary}40` : 'none',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* حالة التحميل */}
        {loading && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
              gap: '12px',
            }}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                style={{
                  height: '220px',
                  borderRadius: '18px',
                  background: 'linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%)',
                  backgroundSize: '200% 100%',
                }}
              />
            ))}
          </div>
        )}

        {error && (
          <div
            style={{
              textAlign: 'center',
              padding: '20px',
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              borderRadius: '16px',
              fontWeight: 700,
            }}
          >
            {error}
          </div>
        )}

        {/* شبكة المنتجات */}
        {!loading && !error && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
              gap: '12px',
            }}
          >
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="albasma-card"
                style={{
                  backgroundColor: '#fff',
                  borderRadius: '18px',
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      width: '100%',
                      height: '116px',
                      borderRadius: '13px',
                      backgroundColor: '#f1f5f9',
                      marginBottom: '10px',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: primary,
                      position: 'relative',
                    }}
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <IconPill />
                    )}
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '6px',
                        right: '6px',
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '999px',
                        backgroundColor: product.inStock ? '#dcfce7' : '#fee2e2',
                        color: product.inStock ? '#166534' : '#991b1b',
                      }}
                    >
                      {product.inStock ? 'متوفر' : 'غير متوفر'}
                    </span>
                  </div>

                  <div style={{ fontSize: '11px', color: primary, fontWeight: 700 }}>
                    {product.category}
                  </div>
                  <h3
                    style={{
                      margin: '4px 0',
                      fontSize: '14px',
                      fontWeight: 800,
                      lineHeight: 1.35,
                    }}
                  >
                    {product.name}
                  </h3>
                  {product.unit && (
                    <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                      {product.unit}
                    </div>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '6px',
                      marginBottom: '9px',
                    }}
                  >
                    <span style={{ fontWeight: 900, fontSize: '15px', color: '#0f172a' }}>
                      {product.price.toFixed(2)} د.ل
                    </span>
                    {product.oldPrice && (
                      <span
                        style={{
                          textDecoration: 'line-through',
                          fontSize: '12px',
                          color: '#94a3b8',
                        }}
                      >
                        {product.oldPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <button
                    disabled={!product.inStock}
                    onClick={() => addToCart(product)}
                    className="albasma-btn"
                    style={{
                      width: '100%',
                      padding: '9px',
                      borderRadius: '11px',
                      border: 'none',
                      backgroundColor: product.inStock ? primary : '#e2e8f0',
                      color: product.inStock ? '#fff' : '#64748b',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: product.inStock ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    {product.inStock ? (
                      <>
                        <IconPlus />
                        <span>أضف للسلة</span>
                      </>
                    ) : (
                      <span>غير متوفر</span>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* زر واتساب العائم */}
      <button
        onClick={() => (cart.length > 0 ? setIsCartOpen(true) : sendWhatsAppOrder())}
        className="albasma-whatsapp-fab albasma-btn"
        aria-label="طلب عبر واتساب"
        style={{
          position: 'fixed',
          left: '16px',
          bottom: '18px',
          zIndex: 35,
          backgroundColor: '#25D366',
          color: '#fff',
          border: 'none',
          borderRadius: '999px',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 800,
          fontSize: '13px',
          cursor: 'pointer',
          boxShadow: '0 8px 20px rgba(37, 211, 102, 0.35)',
        }}
      >
        <IconWhatsApp />
        <span>{cart.length > 0 ? `إتمام الطلب (${cartTotal.toFixed(0)} د.ل)` : 'تواصل واتساب'}</span>
      </button>

      {/* إشعار الإضافة */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            right: '16px',
            bottom: '18px',
            zIndex: 40,
            backgroundColor: '#0f172a',
            color: '#fff',
            padding: '10px 14px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 700,
            boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
          }}
        >
          {toast}
        </div>
      )}

      {/* نافذة السلة */}
      {isCartOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 50,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
          }}
          onClick={() => setIsCartOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#fff',
              width: '100%',
              maxWidth: '540px',
              maxHeight: '82vh',
              borderRadius: '24px 24px 0 0',
              padding: '18px',
              overflowY: 'auto',
              animation: 'fadeSlideUp 0.22s ease both',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <IconCart />
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>سلة المشتريات</h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="albasma-btn"
                style={{
                  border: 'none',
                  background: '#f1f5f9',
                  borderRadius: '10px',
                  padding: '7px',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                <IconClose />
              </button>
            </div>

            {cart.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '28px 0' }}>
                السلة فارغة حالياً
              </p>
            ) : (
              <>
                {cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '11px 0',
                      borderBottom: '1px solid #f1f5f9',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '14px' }}>{product.name}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {product.price.toFixed(2)} د.ل
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        onClick={() => updateQty(product.id, -1)}
                        className="albasma-btn"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <IconMinus />
                      </button>
                      <span style={{ fontWeight: 800, minWidth: '18px', textAlign: 'center' }}>
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQty(product.id, 1)}
                        className="albasma-btn"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <IconPlus />
                      </button>
                    </div>
                  </div>
                ))}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 900,
                    fontSize: '16px',
                    margin: '16px 0',
                  }}
                >
                  <span>الإجمالي</span>
                  <span style={{ color: primary }}>{cartTotal.toFixed(2)} د.ل</span>
                </div>

                <button
                  onClick={sendWhatsAppOrder}
                  className="albasma-btn"
                  style={{
                    width: '100%',
                    padding: '13px',
                    borderRadius: '14px',
                    border: 'none',
                    backgroundColor: '#25D366',
                    color: '#fff',
                    fontWeight: 900,
                    fontSize: '15px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <IconWhatsApp />
                  <span>إرسال الطلب عبر واتساب</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
