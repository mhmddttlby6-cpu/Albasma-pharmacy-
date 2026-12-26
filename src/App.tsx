import React, { useEffect, useMemo, useState } from 'react';
import { CATEGORY_ICONS, PHARMACY_CONFIG } from '../config';
import logoImg from '../logo.png';

export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  inStock: boolean;
  image?: string;
  unit?: string;
  featured?: boolean;
  isBundle?: boolean;
  deliverable?: boolean;
  description?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

type PageKey = 'home' | 'products' | 'bundles' | 'cart' | 'about';

const DEFAULT_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzOkYjntDIQ7m29fvT_ZMwayQcMelTLMbCwYythbS-fZyUpPE1bBwIf9aUPsuhP0uQWbA/exec';

function resolveImageSrc(raw?: string): string {
  const val = (raw || '').trim();
  if (!val) return '';
  if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:')) {
    return val;
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/?$/, '/')}${val.replace(/^\/+/, '')}`;
}

function buildWhatsAppUrl(message: string): string {
  const phone = PHARMACY_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

const BikeIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="5.5" cy="17.5" r="3.5" />
    <circle cx="18.5" cy="17.5" r="3.5" />
    <path d="M15 6h-3l-2 6h6l2 5.5" />
    <path d="M5.5 17.5 10 12l2-6" />
    <path d="M12 6h2" />
  </svg>
);

export default function App() {
  const [page, setPage] = useState<PageKey>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('الكل');
  const [onlyDeliverable, setOnlyDeliverable] = useState<boolean>(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('albasma_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customerName, setCustomerName] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [heroLogoSrc, setHeroLogoSrc] = useState<string>(logoImg || PHARMACY_CONFIG.logoUrl);

  useEffect(() => {
    try {
      localStorage.setItem('albasma_cart_v1', JSON.stringify(cart));
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }
  }, [cart]);

  useEffect(() => {
    let cancelled = false;
    const scriptUrl = PHARMACY_CONFIG.appScriptExecUrl || DEFAULT_SCRIPT_URL;

    async function loadProducts() {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await fetch(`${scriptUrl}?t=${Date.now()}`);
        const data = await res.json();
        if (cancelled) return;
        if (data && data.ok && Array.isArray(data.products)) {
          setProducts(data.products);
        } else {
          setErrorMsg('تعذر قراءة المنتجات من جدول البيانات.');
        }
      } catch {
        if (!cancelled) {
          setErrorMsg('تعذر الاتصال بقاعدة البيانات حالياً. حاول التحديث بعد قليل.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const deliverableCount = useMemo(
    () => products.filter((p) => p.deliverable !== false && p.inStock).length,
    [products]
  );

  const bundleProducts = useMemo(
    () => products.filter((p) => p.isBundle || p.category === 'الباقات'),
    [products]
  );

  const offerProducts = useMemo(
    () =>
      products.filter(
        (p) => (p.discountPercent && p.discountPercent > 0) || (p.oldPrice && p.oldPrice > p.price)
      ),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (page === 'bundles') {
        const isB = Boolean(p.isBundle || p.category === 'الباقات');
        if (!isB) return false;
      } else if (selectedCategory !== 'الكل') {
        if (p.category !== selectedCategory) return false;
      }

      if (
        (selectedCategory === 'الأدوية' || page === 'products') &&
        selectedCategory === 'الأدوية' &&
        selectedSubcategory !== 'الكل'
      ) {
        if ((p.subcategory || '').trim() !== selectedSubcategory) return false;
      }

      if (onlyDeliverable && p.deliverable === false) return false;

      if (onlyDiscounted) {
        const hasDisc =
          Boolean(p.discountPercent && p.discountPercent > 0) ||
          Boolean(p.oldPrice && p.oldPrice > p.price);
        if (!hasDisc) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${p.name} ${p.category} ${p.subcategory || ''} ${p.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [
    products,
    page,
    selectedCategory,
    selectedSubcategory,
    onlyDeliverable,
    onlyDiscounted,
    searchQuery,
  ]);

  function addToCart(product: Product, qty = 1) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { product, quantity: qty }];
    });
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function openInquiryWhatsApp(product?: Product) {
    const text = product
      ? `مرحباً ${PHARMACY_CONFIG.name}، أود الاستفسار عن الصنف: ${product.name}${
          product.unit ? ` (${product.unit})` : ''
        } - السعر: ${product.price} د.ل`
      : `مرحباً ${PHARMACY_CONFIG.name}، أود الاستفسار مع الصيدلي.`;
    window.open(buildWhatsAppUrl(text), '_blank', 'noopener,noreferrer');
  }

  function submitOrderWhatsApp() {
    if (cart.length === 0) return;
    const lines = cart.map(
      (item, idx) =>
        `${idx + 1}. ${item.product.name}${item.product.unit ? ` (${item.product.unit})` : ''} × ${
          item.quantity
        } = ${(item.product.price * item.quantity).toFixed(2)} د.ل`
    );
    const msg = [
      `طلب جديد من ${PHARMACY_CONFIG.name}`,
      customerName ? `الاسم: ${customerName}` : '',
      customerAddress ? `العنوان: ${customerAddress}` : '',
      '--- الأصناف ---',
      ...lines,
      `الإجمالي: ${cartTotal.toFixed(2)} د.ل`,
      customerNotes ? `ملاحظات: ${customerNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  }

  function getDiscountBadge(p: Product): number {
    if (p.discountPercent && p.discountPercent > 0) return Math.round(p.discountPercent);
    if (p.oldPrice && p.oldPrice > p.price && p.oldPrice > 0) {
      return Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
    }
    return 0;
  }

  const navItems: { key: PageKey; label: string }[] = [
    { key: 'home', label: 'الرئيسية' },
    { key: 'products', label: 'المنتجات' },
    { key: 'bundles', label: `الباقات (${bundleProducts.length})` },
    { key: 'cart', label: `السلة والطلب (${cartCount})` },
    { key: 'about', label: 'عن الصيدلية' },
  ];

  const renderProductCard = (product: Product) => {
    const imgSrc = resolveImageSrc(product.image);
    const discount = getDiscountBadge(product);
    const canDeliver = product.deliverable !== false;

    return (
      <article
        key={product.id}
        style={{
          background: '#fff',
          borderRadius: '18px',
          padding: '14px',
          boxShadow: '0 6px 20px rgba(11, 122, 158, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '10px',
          position: 'relative',
          border: '1px solid #E6EEF2',
        }}
      >
        {discount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              background: PHARMACY_CONFIG.theme.danger,
              color: '#fff',
              fontWeight: 700,
              fontSize: '12px',
              padding: '4px 10px',
              borderRadius: '999px',
              zIndex: 2,
            }}
          >
            خصم {discount}%
          </span>
        )}

        <div
          onClick={() => setActiveProduct(product)}
          style={{
            cursor: 'pointer',
            height: '150px',
            borderRadius: '14px',
            background: PHARMACY_CONFIG.theme.surface,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <span style={{ fontSize: '42px' }}>
              {product.isBundle ? '🎁' : CATEGORY_ICONS[product.category] || '💊'}
            </span>
          )}
        </div>

        <div onClick={() => setActiveProduct(product)} style={{ cursor: 'pointer' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '11px',
                background: '#E8F4F8',
                color: PHARMACY_CONFIG.theme.primary,
                padding: '2px 8px',
                borderRadius: '8px',
                fontWeight: 600,
              }}
            >
              {product.category}
            </span>
            {product.subcategory && (
              <span
                style={{
                  fontSize: '11px',
                  background: '#F1F5F9',
                  color: '#334155',
                  padding: '2px 8px',
                  borderRadius: '8px',
                }}
              >
                {product.subcategory}
              </span>
            )}
          </div>

          <h3 style={{ margin: '0 0 4px', fontSize: '16px', color: '#0F172A' }}>{product.name}</h3>
          {product.unit && (
            <div style={{ fontSize: '12px', color: '#64748B' }}>الوحدة: {product.unit}</div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
          <strong style={{ fontSize: '18px', color: PHARMACY_CONFIG.theme.primary }}>
            {product.price.toFixed(2)} د.ل
          </strong>
          {product.oldPrice && product.oldPrice > product.price && (
            <span style={{ fontSize: '13px', color: '#94A3B8', textDecoration: 'line-through' }}>
              {product.oldPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product, 1)}
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '12px',
              border: 'none',
              cursor: product.inStock ? 'pointer' : 'not-allowed',
              background: product.inStock ? PHARMACY_CONFIG.theme.accent : '#CBD5E1',
              color: '#fff',
              fontWeight: 700,
              fontSize: '14px',
            }}
          >
            {product.inStock ? 'أضف للسلة' : 'غير متوفر'}
          </button>

          <span
            title={canDeliver ? 'متاح للتوصيل' : 'الاستلام من الصيدلية فقط'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: canDeliver ? '#E6F7ED' : '#F1F5F9',
              color: canDeliver ? PHARMACY_CONFIG.theme.accent : '#94A3B8',
              border: `1px solid ${canDeliver ? '#B7E4C7' : '#E2E8F0'}`,
            }}
          >
            <BikeIcon size={18} />
          </span>
        </div>
      </article>
    );
  };

  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: PHARMACY_CONFIG.theme.surface,
        color: '#0F172A',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        paddingBottom: '48px',
      }}
    >
      {/* الهيدر الكبير مع الشعار وشريط الصفحات */}
      <header
        style={{
          background: `linear-gradient(135deg, ${PHARMACY_CONFIG.theme.primary}, #085A75)`,
          color: '#fff',
          padding: '20px 16px 16px',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          boxShadow: '0 8px 24px rgba(8, 90, 117, 0.22)',
        }}
      >
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              marginBottom: '14px',
            }}
          >
            <div
              onClick={() => setPage('home')}
              style={{ display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }}
            >
              <img
                src={heroLogoSrc}
                alt={PHARMACY_CONFIG.name}
                onError={() => {
                  if (heroLogoSrc !== PHARMACY_CONFIG.logoUrl) {
                    setHeroLogoSrc(PHARMACY_CONFIG.logoUrl);
                  }
                }}
                style={{
                  width: page === 'home' ? '92px' : '64px',
                  height: page === 'home' ? '92px' : '64px',
                  borderRadius: '22px',
                  objectFit: 'cover',
                  background: '#fff',
                  padding: '4px',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
                  transition: 'all 0.2s ease',
                }}
              />
              <div>
                <h1
                  style={{
                    margin: 0,
                    fontSize: page === 'home' ? '26px' : '20px',
                    fontWeight: 800,
                  }}
                >
                  {PHARMACY_CONFIG.name}
                </h1>
                <p style={{ margin: '4px 0 0', fontSize: '13px', opacity: 0.92 }}>
                  {PHARMACY_CONFIG.about.tagline}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => openInquiryWhatsApp()}
                style={{
                  background: '#25D366',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                استفسار واتساب
              </button>

              <button
                type="button"
                onClick={() => setPage('cart')}
                style={{
                  background: '#fff',
                  color: PHARMACY_CONFIG.theme.primary,
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span>السلة ({cartCount})</span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px',
                    color: PHARMACY_CONFIG.theme.accent,
                  }}
                >
                  <BikeIcon size={15} />
                  {deliverableCount}
                </span>
              </button>
            </div>
          </div>

          {/* شريط الصفحات العلوي */}
          <nav style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {navItems.map((item) => {
              const active = page === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setPage(item.key);
                    if (item.key === 'products') setSelectedCategory('الكل');
                  }}
                  style={{
                    whiteSpace: 'nowrap',
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '13px',
                    background: active ? '#fff' : 'rgba(255,255,255,0.14)',
                    color: active ? PHARMACY_CONFIG.theme.primary : '#fff',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: '1120px', margin: '20px auto 0', padding: '0 16px' }}>
        {loading && (
          <div style={{ textAlign: 'center', padding: '48px', fontWeight: 700 }}>
            جاري تحميل منتجات الصيدلية...
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              color: '#991B1B',
              padding: '14px 16px',
              borderRadius: '14px',
              marginBottom: '16px',
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* صفحة عن الصيدلية */}
        {page === 'about' && (
          <section
            style={{
              background: '#fff',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
              display: 'grid',
              gap: '12px',
            }}
          >
            <h2 style={{ margin: 0, color: PHARMACY_CONFIG.theme.primary }}>
              عن {PHARMACY_CONFIG.name}
            </h2>
            <p style={{ margin: 0 }}>{PHARMACY_CONFIG.about.tagline}</p>
            <div>
              <strong>العنوان:</strong> {PHARMACY_CONFIG.about.address}
            </div>
            <div>
              <strong>ساعات العمل:</strong> {PHARMACY_CONFIG.about.workingHours}
            </div>
            <div>
              <strong>رقم التواصل:</strong> {PHARMACY_CONFIG.about.phoneDisplay}
            </div>
            <div>
              <strong>التوصيل:</strong> {PHARMACY_CONFIG.about.deliveryNote}
            </div>
            <div
              style={{
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                padding: '12px',
                borderRadius: '12px',
                fontSize: '14px',
              }}
            >
              {PHARMACY_CONFIG.about.safetyNote}
            </div>
            <div style={{ marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => openInquiryWhatsApp()}
                style={{
                  background: PHARMACY_CONFIG.theme.primary,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 20px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                تواصل مع الصيدلي عبر واتساب
              </button>
            </div>
          </section>
        )}

        {/* صفحة السلة والطلب */}
        {page === 'cart' && (
          <section
            style={{
              background: '#fff',
              borderRadius: '20px',
              padding: '20px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
            }}
          >
            <h2 style={{ marginTop: 0 }}>السلة وإتمام الطلب</h2>
            {cart.length === 0 ? (
              <p style={{ color: '#64748B' }}>السلة فارغة حالياً.</p>
            ) : (
              <>
                <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
                  {cart.map((item) => (
                    <div
                      key={item.product.id}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px',
                        borderRadius: '14px',
                        background: PHARMACY_CONFIG.theme.surface,
                      }}
                    >
                      <div>
                        <strong>{item.product.name}</strong>
                        <div style={{ fontSize: '13px', color: '#64748B' }}>
                          {item.product.price.toFixed(2)} د.ل للصنف
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, -1)}
                          style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                        >
                          -
                        </button>
                        <strong>{item.quantity}</strong>
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, 1)}
                          style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
                  <input
                    type="text"
                    placeholder="الاسم الكامل"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    style={{ padding: '12px', borderRadius: '12px', border: '1px solid #CBD5E1' }}
                  />
                  <input
                    type="text"
                    placeholder="عنوان التوصيل أو المنطقة"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    style={{ padding: '12px', borderRadius: '12px', border: '1px solid #CBD5E1' }}
                  />
                  <textarea
                    placeholder="ملاحظات إضافية للصيدلي"
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    rows={3}
                    style={{ padding: '12px', borderRadius: '12px', border: '1px solid #CBD5E1' }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <strong style={{ fontSize: '20px', color: PHARMACY_CONFIG.theme.primary }}>
                    الإجمالي: {cartTotal.toFixed(2)} د.ل
                  </strong>
                  <button
                    type="button"
                    onClick={submitOrderWhatsApp}
                    style={{
                      background: '#25D366',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '14px',
                      padding: '14px 24px',
                      fontWeight: 800,
                      fontSize: '15px',
                      cursor: 'pointer',
                    }}
                  >
                    إرسال الطلب عبر واتساب
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        {/* الصفحات الرئيسية / المنتجات / الباقات */}
        {(page === 'home' || page === 'products' || page === 'bundles') && !loading && (
          <>
            {/* شريط البحث والفلاتر */}
            <section
              style={{
                background: '#fff',
                borderRadius: '18px',
                padding: '14px',
                marginBottom: '18px',
                display: 'grid',
                gap: '12px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <input
                  type="search"
                  placeholder="ابحث عن دواء، باقة، حليب، أو عرض..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    flex: '1 1 260px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setOnlyDeliverable((v) => !v)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    background: onlyDeliverable ? '#E6F7ED' : '#fff',
                    color: onlyDeliverable ? PHARMACY_CONFIG.theme.accent : '#334155',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <BikeIcon size={16} />
                  قابل للتوصيل فقط
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyDiscounted((v) => !v)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    background: onlyDiscounted ? '#FEF2F2' : '#fff',
                    color: onlyDiscounted ? PHARMACY_CONFIG.theme.danger : '#334155',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  العروض والتخفيضات
                </button>
              </div>

              {page !== 'bundles' && (
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                  {PHARMACY_CONFIG.categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat);
                          setSelectedSubcategory('الكل');
                        }}
                        style={{
                          whiteSpace: 'nowrap',
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: active ? 'none' : '1px solid #E2E8F0',
                          background: active ? PHARMACY_CONFIG.theme.primary : '#F8FAFC',
                          color: active ? '#fff' : '#0F172A',
                          fontWeight: 700,
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        {CATEGORY_ICONS[cat] || ''} {cat}
                      </button>
                    );
                  })}
                </div>
              )}

              {page !== 'bundles' && selectedCategory === 'الأدوية' && (
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
                  {PHARMACY_CONFIG.medicineSubcategories.map((sub) => {
                    const active = selectedSubcategory === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSelectedSubcategory(sub)}
                        style={{
                          whiteSpace: 'nowrap',
                          padding: '6px 12px',
                          borderRadius: '999px',
                          border: 'none',
                          background: active ? PHARMACY_CONFIG.theme.accent : '#E2E8F0',
                          color: active ? '#fff' : '#1E293B',
                          fontWeight: 700,
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* أقسام سريعة في الصفحة الرئيسية */}
            {page === 'home' && offerProducts.length > 0 && (
              <section style={{ marginBottom: '24px' }}>
                <h2 style={{ margin: '0 0 12px', fontSize: '20px' }}>أحدث التخفيضات والعروض</h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {offerProducts.slice(0, 4).map(renderProductCard)}
                </div>
              </section>
            )}

            {page === 'home' && bundleProducts.length > 0 && (
              <section style={{ marginBottom: '24px' }}>
                <h2 style={{ margin: '0 0 12px', fontSize: '20px' }}>الباقات المميزة</h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {bundleProducts.slice(0, 4).map(renderProductCard)}
                </div>
              </section>
            )}

            {/* شبكة المنتجات الرئيسية */}
            <section>
              <h2 style={{ margin: '0 0 12px', fontSize: '20px' }}>
                {page === 'bundles'
                  ? 'جميع الباقات'
                  : selectedCategory === 'الكل'
                  ? 'كل المنتجات'
                  : selectedCategory}
              </h2>
              {filteredProducts.length === 0 ? (
                <div
                  style={{
                    background: '#fff',
                    borderRadius: '16px',
                    padding: '32px',
                    textAlign: 'center',
                    color: '#64748B',
                  }}
                >
                  لا توجد أصناف مطابقة للبحث أو التصفية الحالية.
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {filteredProducts.map(renderProductCard)}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* صفحة تفاصيل الصنف المستقلة */}
      {activeProduct && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
        >
          <div
            style={{
              background: '#fff',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '20px 18px 96px',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              style={{
                position: 'sticky',
                top: 0,
                float: 'left',
                background: '#F1F5F9',
                border: 'none',
                borderRadius: '10px',
                padding: '8px 14px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              إغلاق ✕
            </button>

            <div
              style={{
                height: '220px',
                borderRadius: '18px',
                background: PHARMACY_CONFIG.theme.surface,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                marginBottom: '16px',
              }}
            >
              {resolveImageSrc(activeProduct.image) ? (
                <img
                  src={resolveImageSrc(activeProduct.image)}
                  alt={activeProduct.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ fontSize: '64px' }}>💊</span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              <span
                style={{
                  background: '#E8F4F8',
                  color: PHARMACY_CONFIG.theme.primary,
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '12px',
                }}
              >
                {activeProduct.category}
              </span>
              {activeProduct.subcategory && (
                <span
                  style={{
                    background: '#F1F5F9',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                >
                  {activeProduct.subcategory}
                </span>
              )}
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: activeProduct.deliverable !== false ? '#E6F7ED' : '#F1F5F9',
                  color: activeProduct.deliverable !== false ? PHARMACY_CONFIG.theme.accent : '#64748B',
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                <BikeIcon size={14} />
                {activeProduct.deliverable !== false ? 'متاح للتوصيل' : 'من الصيدلية فقط'}
              </span>
            </div>

            <h2 style={{ margin: '0 0 8px' }}>{activeProduct.name}</h2>
            <div style={{ fontSize: '22px', fontWeight: 800, color: PHARMACY_CONFIG.theme.primary }}>
              {activeProduct.price.toFixed(2)} د.ل
              {activeProduct.oldPrice && activeProduct.oldPrice > activeProduct.price && (
                <span
                  style={{
                    marginRight: '10px',
                    fontSize: '15px',
                    color: '#94A3B8',
                    textDecoration: 'line-through',
                  }}
                >
                  {activeProduct.oldPrice.toFixed(2)}
                </span>
              )}
            </div>

            <p style={{ marginTop: '14px', lineHeight: 1.7, color: '#334155' }}>
              {activeProduct.description ||
                'لا توجد تفاصيل إضافية مسجلة لهذا الصنف حالياً. يمكنك الاستفسار مباشرة مع الصيدلي.'}
            </p>

            {/* شريط سفلي ثابت: إضافة للسلة أو استفسار واتساب */}
            <div
              style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                background: '#fff',
                borderTop: '1px solid #E2E8F0',
                padding: '12px 16px',
                display: 'flex',
                gap: '10px',
                zIndex: 70,
              }}
            >
              <button
                type="button"
                disabled={!activeProduct.inStock}
                onClick={() => {
                  addToCart(activeProduct, 1);
                  setActiveProduct(null);
                }}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '14px',
                  border: 'none',
                  background: activeProduct.inStock ? PHARMACY_CONFIG.theme.accent : '#CBD5E1',
                  color: '#fff',
                  fontWeight: 800,
                  cursor: activeProduct.inStock ? 'pointer' : 'not-allowed',
                }}
              >
                {activeProduct.inStock ? 'إضافة للسلة' : 'غير متوفر'}
              </button>
              <button
                type="button"
                onClick={() => openInquiryWhatsApp(activeProduct)}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '14px',
                  border: 'none',
                  background: '#25D366',
                  color: '#fff',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                استفسار عبر واتساب
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
