import React, { Component, useEffect, useMemo, useState } from 'react';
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

function toNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.replace(/[^\d.-]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed) && cleaned !== '') return parsed;
  }
  return fallback;
}

function toBool(val: unknown, fallback: boolean): boolean {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0;
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase();
    if (['true', '1', 'yes', 'نعم', 'متوفر', 'available'].includes(s)) return true;
    if (['false', '0', 'no', 'لا', 'غير متوفر', 'out'].includes(s)) return false;
  }
  return fallback;
}

function normalizeProduct(raw: Record<string, unknown>, index: number): Product {
  const price = toNum(raw.price, 0);
  const oldPriceRaw = raw.oldPrice !== undefined ? raw.oldPrice : raw.old_price;
  const oldPriceNum = toNum(oldPriceRaw, 0);
  const discountNum = toNum(raw.discountPercent ?? raw.discount_percent, 0);
  const stockRaw = raw.inStock !== undefined ? raw.inStock : raw.stock;

  return {
    id: String(raw.id ?? index + 1),
    name: String(raw.name ?? '').trim() || `صنف #${index + 1}`,
    category: String(raw.category ?? 'الأدوية').trim() || 'الأدوية',
    subcategory: String(raw.subcategory ?? '').trim(),
    price,
    oldPrice: oldPriceNum > 0 ? oldPriceNum : undefined,
    discountPercent: discountNum > 0 ? discountNum : undefined,
    inStock: toBool(stockRaw, true),
    image: String(raw.image ?? '').trim(),
    unit: String(raw.unit ?? '').trim(),
    featured: toBool(raw.featured, false),
    isBundle: toBool(raw.isBundle ?? raw.is_bundle, false),
    deliverable: toBool(raw.deliverable, true),
    description: String(raw.description ?? raw.desc ?? '').trim(),
  };
}

function resolveImageSrc(raw?: string): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:')) {
    return val;
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/?$/, '/')}${val.replace(/^\/+/, '')}`;
}

function buildWhatsAppUrl(message: string): string {
  const phone = String(PHARMACY_CONFIG.whatsappNumber || '').replace(/[^\d]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(err: Error) {
    return { hasError: true, message: err?.message || 'حدث خطأ غير متوقع' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div dir="rtl" style={{ padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
          <h2>تعذر عرض الصفحة</h2>
          <p>{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('albasma_cart_v1');
              window.location.reload();
            }}
          >
            إعادة تحميل وتصفير السلة
          </button>
        </div>
      );
    }
    return this.props.children;
  }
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

function PharmacyApp() {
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
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && item.product)
        .map((item) => ({
          product: normalizeProduct(item.product as Record<string, unknown>, 0),
          quantity: Math.max(1, toNum(item.quantity, 1)),
        }));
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
          const normalized = data.products.map((row: Record<string, unknown>, idx: number) =>
            normalizeProduct(row, idx)
          );
          setProducts(normalized);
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
    () => cart.reduce((sum, item) => sum + toNum(item.quantity, 0), 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + toNum(item.product.price, 0) * toNum(item.quantity, 0), 0),
    [cart]
  );

  const bundleProducts = useMemo(
    () => products.filter((p) => p.isBundle || p.category === 'الباقات'),
    [products]
  );

  const discountedProducts = useMemo(
    () =>
      products.filter(
        (p) => (p.discountPercent && p.discountPercent > 0) || (p.oldPrice && p.oldPrice > p.price)
      ),
    [products]
  );

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured),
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

      if (selectedCategory === 'الأدوية' && selectedSubcategory !== 'الكل') {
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
    const price = toNum(product?.price, 0);
    const text = product
      ? `مرحباً ${PHARMACY_CONFIG.name}، أود الاستفسار عن الصنف: ${product.name}${
          product.unit ? ` (${product.unit})` : ''
        } - السعر: ${price > 0 ? `${price.toFixed(2)} د.ل` : 'يُحدد مع الصيدلي'}`
      : `مرحباً ${PHARMACY_CONFIG.name}، أود الاستفسار مع الصيدلي.`;
    window.open(buildWhatsAppUrl(text), '_blank', 'noopener,noreferrer');
  }

  function submitOrderWhatsApp() {
    if (cart.length === 0) return;
    const lines = cart.map((item, idx) => {
      const unitPrice = toNum(item.product.price, 0);
      return `${idx + 1}. ${item.product.name}${item.product.unit ? ` (${item.product.unit})` : ''} × ${
        item.quantity
      } = ${(unitPrice * item.quantity).toFixed(2)} د.ل`;
    });
    const msg = [
      `طلب جديد من ${PHARMACY_CONFIG.name}`,
      customerName ? `الاسم: ${customerName}` : '',
      customerAddress ? `العنوان: ${customerAddress}` : '',
      '--- الأصناف ---',
      ...lines,
      `الإجمالي: ${toNum(cartTotal, 0).toFixed(2)} د.ل`,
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
    { key: 'products', label: 'كل المنتجات' },
    { key: 'bundles', label: `الباقات (${bundleProducts.length})` },
    { key: 'cart', label: `السلة (${cartCount})` },
    { key: 'about', label: 'عن الصيدلية' },
  ];

  const renderProductCard = (product: Product) => {
    const imgSrc = resolveImageSrc(product.image);
    const discount = getDiscountBadge(product);
    const canDeliver = product.deliverable !== false;
    const price = toNum(product.price, 0);
    const oldPrice = toNum(product.oldPrice, 0);

    return (
      <article
        key={product.id}
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          padding: '12px',
          border: '1px solid #E5E7EB',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '8px',
          position: 'relative',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
      >
        {discount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: '#EF4444',
              color: '#fff',
              fontWeight: 800,
              fontSize: '11px',
              padding: '3px 9px',
              borderRadius: '999px',
              zIndex: 2,
            }}
          >
            -{discount}%
          </span>
        )}

        {canDeliver && (
          <span
            title="متاح للتوصيل"
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              background: '#ECFDF5',
              color: '#059669',
              width: '28px',
              height: '28px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
              border: '1px solid #A7F3D0',
            }}
          >
            <BikeIcon size={14} />
          </span>
        )}

        <div
          onClick={() => setActiveProduct(product)}
          style={{
            cursor: 'pointer',
            height: '165px',
            borderRadius: '12px',
            background: '#F9FAFB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            padding: '8px',
          }}
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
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

        <div onClick={() => setActiveProduct(product)} style={{ cursor: 'pointer', flex: 1 }}>
          <div style={{ fontSize: '11px', color: PHARMACY_CONFIG.theme.primary, fontWeight: 700, marginBottom: '4px' }}>
            {product.category}
            {product.subcategory ? ` • ${product.subcategory}` : ''}
          </div>
          <h3
            style={{
              margin: '0 0 4px',
              fontSize: '14px',
              lineHeight: 1.4,
              color: '#111827',
              fontWeight: 700,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.name}
          </h3>
          {product.description && (
            <p
              style={{
                margin: 0,
                fontSize: '11.5px',
                color: '#6B7280',
                lineHeight: 1.45,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {product.description}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '4px' }}>
          <strong style={{ fontSize: '16px', color: '#0B7A9E', fontWeight: 800 }}>
            {price > 0 ? `${price.toFixed(2)} د.ل` : 'يُحدد مع الصيدلي'}
          </strong>
          {oldPrice > price && price > 0 && (
            <span style={{ fontSize: '12px', color: '#9CA3AF', textDecoration: 'line-through' }}>
              {oldPrice.toFixed(2)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={() => addToCart(product, 1)}
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '10px',
            border: 'none',
            cursor: product.inStock ? 'pointer' : 'not-allowed',
            background: product.inStock ? PHARMACY_CONFIG.theme.primary : '#E5E7EB',
            color: product.inStock ? '#fff' : '#6B7280',
            fontWeight: 700,
            fontSize: '13px',
          }}
        >
          {product.inStock ? '+ أضف إلى السلة' : 'غير متوفر حالياً'}
        </button>
      </article>
    );
  };

  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: '#F8FAFC',
        color: '#0F172A',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        paddingBottom: '64px',
      }}
    >
      {/* شريط علوي رفيع */}
      <div
        style={{
          background: '#085A75',
          color: '#E0F2FE',
          fontSize: '12px',
          padding: '6px 16px',
          textAlign: 'center',
          fontWeight: 600,
        }}
      >
        {PHARMACY_CONFIG.about.workingHours} • {PHARMACY_CONFIG.about.deliveryNote}
      </div>

      {/* الهيدر الرئيسي النظيف */}
      <header
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '12px 16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            {/* الشعار */}
            <div
              onClick={() => setPage('home')}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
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
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  objectFit: 'cover',
                  border: '1px solid #E2E8F0',
                }}
              />
              <div>
                <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0B7A9E' }}>
                  {PHARMACY_CONFIG.name}
                </h1>
                <div style={{ fontSize: '11px', color: '#64748B' }}>أصناف أصلية واستشارة موثوقة</div>
              </div>
            </div>

            {/* شريط البحث المركزي */}
            <div style={{ flex: '1 1 260px', maxWidth: '480px', order: 2 }}>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (page !== 'products' && page !== 'bundles') setPage('products');
                }}
                placeholder="ابحث عن دواء، فيتامين، منتج عناية..."
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  borderRadius: '999px',
                  border: '1.5px solid #CBD5E1',
                  background: '#F8FAFC',
                  fontSize: '13.5px',
                  outline: 'none',
                }}
              />
            </div>

            {/* أزرار السلة والواتساب */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', order: 3 }}>
              <button
                type="button"
                onClick={() => openInquiryWhatsApp()}
                style={{
                  background: '#ECFDF5',
                  color: '#059669',
                  border: '1px solid #A7F3D0',
                  borderRadius: '999px',
                  padding: '8px 14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                واتساب الصيدلي
              </button>

              <button
                type="button"
                onClick={() => setPage('cart')}
                style={{
                  background: PHARMACY_CONFIG.theme.primary,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '8px 16px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                السلة ({cartCount})
              </button>
            </div>
          </div>

          {/* شريط التنقل */}
          <nav style={{ display: 'flex', gap: '6px', overflowX: 'auto', marginTop: '10px', paddingBottom: '2px' }}>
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
                    padding: '6px 14px',
                    borderRadius: '999px',
                    border: active ? `1px solid ${PHARMACY_CONFIG.theme.primary}` : '1px solid transparent',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '13px',
                    background: active ? '#E8F4F8' : 'transparent',
                    color: active ? PHARMACY_CONFIG.theme.primary : '#334155',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '18px auto 0', padding: '0 16px' }}>
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 16px', fontWeight: 700, color: '#475569' }}>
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

        {/* الصفحة الرئيسية بأسلوب المتاجر الصيدلانية الحديثة */}
        {!loading && page === 'home' && (
          <div style={{ display: 'grid', gap: '28px' }}>
            {/* بانر العروض الرئيسي (Hero) */}
            <section
              style={{
                background: 'linear-gradient(125deg, #0B7A9E 0%, #064E66 100%)',
                borderRadius: '22px',
                padding: '32px 24px',
                color: '#fff',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '20px',
                boxShadow: '0 12px 30px rgba(11, 122, 158, 0.18)',
              }}
            >
              <div style={{ maxWidth: '520px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    background: 'rgba(255,255,255,0.18)',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 700,
                    marginBottom: '10px',
                  }}
                >
                  عروض وباقات صيدلية البسمة
                </span>
                <h2 style={{ margin: '0 0 8px', fontSize: '26px', fontWeight: 800 }}>
                  كل احتياجات صحتك وجمالك في مكان واحد
                </h2>
                <p style={{ margin: '0 0 16px', fontSize: '14px', opacity: 0.92, lineHeight: 1.6 }}>
                  {PHARMACY_CONFIG.about.tagline}
                </p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setPage('products');
                      setOnlyDiscounted(true);
                    }}
                    style={{
                      background: '#fff',
                      color: '#0B7A9E',
                      border: 'none',
                      borderRadius: '999px',
                      padding: '10px 20px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    تصفح العروض الآن
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPage('products');
                      setOnlyDiscounted(false);
                    }}
                    style={{
                      background: 'rgba(255,255,255,0.16)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.35)',
                      borderRadius: '999px',
                      padding: '10px 20px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    جميع المنتجات
                  </button>
                </div>
              </div>
            </section>

            {/* تسوق حسب القسم (بطاقات أنيقة) */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>تسوق حسب القسم</h2>
                <button
                  type="button"
                  onClick={() => setPage('products')}
                  style={{ background: 'none', border: 'none', color: '#0B7A9E', fontWeight: 700, cursor: 'pointer' }}
                >
                  عرض الكل ←
                </button>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))',
                  gap: '12px',
                }}
              >
                {PHARMACY_CONFIG.categories
                  .filter((c) => c !== 'الكل')
                  .map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setPage('products');
                      }}
                      style={{
                        background: '#fff',
                        border: '1px solid #E5E7EB',
                        borderRadius: '16px',
                        padding: '14px 8px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                      }}
                    >
                      <span
                        style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '999px',
                          background: '#E8F4F8',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '24px',
                        }}
                      >
                        {CATEGORY_ICONS[cat] || '💊'}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B', textAlign: 'center' }}>
                        {cat}
                      </span>
                    </button>
                  ))}
              </div>
            </section>

            {/* العروض والخصومات */}
            {discountedProducts.length > 0 && (
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>🔥 العروض والخصومات</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyDiscounted(true);
                      setPage('products');
                    }}
                    style={{ background: 'none', border: 'none', color: '#0B7A9E', fontWeight: 700, cursor: 'pointer' }}
                  >
                    كل العروض ←
                  </button>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {discountedProducts.slice(0, 8).map(renderProductCard)}
                </div>
              </section>
            )}

            {/* مختارات مميزة */}
            {featuredProducts.length > 0 && (
              <section>
                <h2 style={{ margin: '0 0 14px', fontSize: '19px', fontWeight: 800 }}>⭐ مختارات الصيدلية</h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {featuredProducts.slice(0, 8).map(renderProductCard)}
                </div>
              </section>
            )}

            {/* أحدث المنتجات */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>الأصناف المتوفرة</h2>
                <button
                  type="button"
                  onClick={() => {
                    setOnlyDiscounted(false);
                    setSelectedCategory('الكل');
                    setPage('products');
                  }}
                  style={{ background: 'none', border: 'none', color: '#0B7A9E', fontWeight: 700, cursor: 'pointer' }}
                >
                  عرض جميع الأصناف ←
                </button>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                  gap: '14px',
                }}
              >
                {products.slice(0, 12).map(renderProductCard)}
              </div>
            </section>
          </div>
        )}

        {/* صفحة المنتجات / الباقات مع الفلاتر */}
        {!loading && (page === 'products' || page === 'bundles') && (
          <>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                marginBottom: '14px',
                alignItems: 'center',
              }}
            >
              <label style={{ display: 'inline-flex', gap: '6px', alignItems: 'center', fontSize: '13px', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={onlyDeliverable}
                  onChange={(e) => setOnlyDeliverable(e.target.checked)}
                />
                متاح للتوصيل فقط
              </label>
              <label style={{ display: 'inline-flex', gap: '6px', alignItems: 'center', fontSize: '13px', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={onlyDiscounted}
                  onChange={(e) => setOnlyDiscounted(e.target.checked)}
                />
                العروض والخصومات فقط
              </label>
            </div>

            {page !== 'bundles' && (
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '12px', paddingBottom: '4px' }}>
                {PHARMACY_CONFIG.categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSelectedSubcategory('الكل');
                    }}
                    style={{
                      whiteSpace: 'nowrap',
                      padding: '8px 14px',
                      borderRadius: '999px',
                      border: '1px solid #CBD5E1',
                      background: selectedCategory === cat ? PHARMACY_CONFIG.theme.primary : '#fff',
                      color: selectedCategory === cat ? '#fff' : '#0F172A',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '13px',
                    }}
                  >
                    {CATEGORY_ICONS[cat] || ''} {cat}
                  </button>
                ))}
              </div>
            )}

            {selectedCategory === 'الأدوية' && page !== 'bundles' && (
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '16px' }}>
                {PHARMACY_CONFIG.medicineSubcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSelectedSubcategory(sub)}
                    style={{
                      whiteSpace: 'nowrap',
                      padding: '6px 12px',
                      borderRadius: '10px',
                      border: '1px solid #CBD5E1',
                      background: selectedSubcategory === sub ? '#085A75' : '#F8FAFC',
                      color: selectedSubcategory === sub ? '#fff' : '#334155',
                      cursor: 'pointer',
                      fontSize: '12.5px',
                      fontWeight: 600,
                    }}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 16px', color: '#64748B', background: '#fff', borderRadius: '16px' }}>
                لا توجد منتجات مطابقة لخيارات البحث الحالية.
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                  gap: '14px',
                }}
              >
                {filteredProducts.map(renderProductCard)}
              </div>
            )}
          </>
        )}

        {/* صفحة عن الصيدلية */}
        {!loading && page === 'about' && (
          <section
            style={{
              background: '#fff',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
              display: 'grid',
              gap: '12px',
            }}
          >
            <h2 style={{ margin: 0, color: PHARMACY_CONFIG.theme.primary }}>
              عن {PHARMACY_CONFIG.name}
            </h2>
            <p style={{ margin: 0, lineHeight: 1.6 }}>{PHARMACY_CONFIG.about.tagline}</p>
            <div>
              <strong>العنوان:</strong> {PHARMACY_CONFIG.about.address}
            </div>
            <div>
              <strong>ساعات العمل:</strong> {PHARMACY_CONFIG.about.workingHours}
            </div>
            <div>
              <strong>الهاتف:</strong> {PHARMACY_CONFIG.about.phoneDisplay}
            </div>
            <div>
              <strong>التوصيل:</strong> {PHARMACY_CONFIG.about.deliveryNote}
            </div>
            <div>
              <strong>تنبيه صيدلاني:</strong> {PHARMACY_CONFIG.about.safetyNote}
            </div>
          </section>
        )}

        {/* صفحة السلة */}
        {!loading && page === 'cart' && (
          <section
            style={{
              background: '#fff',
              borderRadius: '20px',
              padding: '20px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
              display: 'grid',
              gap: '14px',
            }}
          >
            <h2 style={{ margin: 0 }}>السلة وإتمام الطلب</h2>
            {cart.length === 0 ? (
              <p style={{ margin: 0, color: '#64748B' }}>السلة فارغة حالياً.</p>
            ) : (
              <>
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '1px solid #E2E8F0',
                      paddingBottom: '10px',
                    }}
                  >
                    <div>
                      <strong>{item.product.name}</strong>
                      <div style={{ fontSize: '13px', color: '#64748B' }}>
                        {toNum(item.product.price, 0).toFixed(2)} د.ل
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button type="button" onClick={() => updateQty(item.product.id, -1)}>
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.product.id, 1)}>
                        +
                      </button>
                    </div>
                  </div>
                ))}
                <input
                  placeholder="الاسم"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  style={{ padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
                />
                <input
                  placeholder="العنوان"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  style={{ padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
                />
                <input
                  placeholder="ملاحظات"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  style={{ padding: '10px', borderRadius: '10px', border: '1px solid #CBD5E1' }}
                />
                <strong style={{ fontSize: '18px' }}>
                  الإجمالي: {toNum(cartTotal, 0).toFixed(2)} د.ل
                </strong>
                <button
                  type="button"
                  onClick={submitOrderWhatsApp}
                  style={{
                    background: '#25D366',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontSize: '15px',
                  }}
                >
                  إرسال الطلب عبر واتساب
                </button>
              </>
            )}
          </section>
        )}
      </main>

      {/* نافذة تفاصيل المنتج مع تكبير الصورة */}
      {activeProduct && (
        <div
          onClick={() => setActiveProduct(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 60,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: '20px',
              padding: '20px',
              maxWidth: '520px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              display: 'grid',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '18px' }}>{activeProduct.name}</h3>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                style={{
                  border: '1px solid #CBD5E1',
                  background: '#F8FAFC',
                  borderRadius: '8px',
                  padding: '4px 10px',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                ✕
              </button>
            </div>

            {resolveImageSrc(activeProduct.image) && (
              <div
                style={{
                  borderRadius: '14px',
                  overflow: 'hidden',
                  background: '#F8FAFC',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '10px',
                }}
              >
                <img
                  src={resolveImageSrc(activeProduct.image)}
                  alt={activeProduct.name}
                  onClick={() =>
                    window.open(resolveImageSrc(activeProduct.image), '_blank', 'noopener,noreferrer')
                  }
                  title="اضغط لفتح الصورة بالحجم الكامل"
                  style={{
                    width: '100%',
                    maxHeight: '360px',
                    objectFit: 'contain',
                    borderRadius: '10px',
                    cursor: 'zoom-in',
                  }}
                />
              </div>
            )}

            {activeProduct.unit && (
              <div style={{ fontSize: '13px', color: '#64748B' }}>الوحدة: {activeProduct.unit}</div>
            )}

            <p style={{ margin: 0, color: '#334155', lineHeight: 1.6 }}>
              {activeProduct.description || 'لا يوجد وصف إضافي مسجل لهذا الصنف حالياً.'}
            </p>

            <strong style={{ fontSize: '19px', color: PHARMACY_CONFIG.theme.primary }}>
              {toNum(activeProduct.price, 0) > 0
                ? `${toNum(activeProduct.price, 0).toFixed(2)} د.ل`
                : 'يُحدد مع الصيدلي'}
            </strong>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                disabled={!activeProduct.inStock}
                onClick={() => {
                  addToCart(activeProduct, 1);
                  setActiveProduct(null);
                }}
                style={{
                  flex: 1,
                  background: activeProduct.inStock ? PHARMACY_CONFIG.theme.accent : '#CBD5E1',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '11px',
                  fontWeight: 700,
                  cursor: activeProduct.inStock ? 'pointer' : 'not-allowed',
                }}
              >
                {activeProduct.inStock ? 'أضف للسلة' : 'غير متوفر'}
              </button>
              <button
                type="button"
                onClick={() => openInquiryWhatsApp(activeProduct)}
                style={{
                  background: '#25D366',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '11px 16px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                استفسار
              </button>
            </div>
          </div>
        </div>
      )}

      {/* زر واتساب عائم */}
      <button
        type="button"
        onClick={() => openInquiryWhatsApp()}
        title="تواصل مع الصيدلي عبر واتساب"
        style={{
          position: 'fixed',
          bottom: '18px',
          left: '18px',
          background: '#25D366',
          color: '#fff',
          border: 'none',
          borderRadius: '999px',
          padding: '12px 18px',
          fontWeight: 800,
          boxShadow: '0 8px 20px rgba(37, 211, 102, 0.35)',
          cursor: 'pointer',
          zIndex: 50,
          fontSize: '13px',
        }}
      >
        💬 استشارة واتساب
      </button>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PharmacyApp />
    </ErrorBoundary>
  );
}
