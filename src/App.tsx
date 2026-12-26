import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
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

export interface OfferSlide {
  id: string;
  title: string;
  subtitle: string;
  image?: string;
  badge?: string;
  productId?: string;
  category?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

type PageKey = 'home' | 'products' | 'bundles' | 'cart' | 'about';

const DEFAULT_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzOkYjntDIQ7m29fvT_ZMwayQcMelTLMbCwYythbS-fZyUpPE1bBwIf9aUPsuhP0uQWbA/exec';

const STORE_STYLES = `
  :root {
    --primary: ${PHARMACY_CONFIG.theme.primary};
    --primary-dark: #07556f;
    --accent: ${PHARMACY_CONFIG.theme.accent};
    --danger: ${PHARMACY_CONFIG.theme.danger};
    --bg: #f3f7fa;
    --card: #ffffff;
    --ink: #0f172a;
    --muted: #64748b;
    --line: #e2e8f0;
  }
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  @keyframes popIn {
    from { opacity: 0; transform: translateY(10px) scale(0.985); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .albasma-shell {
    min-height: 100vh;
    background: var(--bg);
    color: var(--ink);
    display: flex;
    flex-direction: column;
    padding-bottom: 76px;
  }
  @media (min-width: 900px) {
    .albasma-shell { padding-bottom: 0; }
    .albasma-mobile-nav, .albasma-fab { display: none !important; }
  }
  .albasma-container {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 16px;
    box-sizing: border-box;
  }
  .albasma-card {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 20px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 10px;
    position: relative;
    transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.24s ease;
  }
  .albasma-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 18px 34px rgba(11, 122, 158, 0.12);
    border-color: rgba(11, 122, 158, 0.35);
  }
  .albasma-card-img-wrap {
    height: 176px;
    border-radius: 15px;
    background: linear-gradient(180deg, #f8fbfd 0%, #eef5f9 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    padding: 10px;
    cursor: pointer;
    position: relative;
  }
  .albasma-card-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .albasma-card:hover .albasma-card-img-wrap img {
    transform: scale(1.07);
  }
  .albasma-hero {
    position: relative;
    border-radius: 28px;
    overflow: hidden;
    background: radial-gradient(circle at 15% 20%, #159bc4 0%, var(--primary) 48%, var(--primary-dark) 100%);
    color: #fff;
    padding: 28px 24px;
    box-shadow: 0 20px 45px rgba(7, 85, 111, 0.22);
    touch-action: pan-y;
  }
  .albasma-hero::after {
    content: "";
    position: absolute;
    inset: -40% auto auto -15%;
    width: 340px;
    height: 340px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
    pointer-events: none;
  }
  .albasma-cat-tile {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 18px;
    padding: 14px 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  }
  .albasma-cat-tile:hover {
    transform: translateY(-3px);
    border-color: var(--primary);
    box-shadow: 0 10px 22px rgba(11, 122, 158, 0.1);
  }
  .albasma-skeleton {
    height: 280px;
    border-radius: 20px;
    background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite linear;
  }
  .albasma-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.72);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 80;
  }
  .albasma-modal-card {
    background: #fff;
    border-radius: 24px;
    padding: 22px;
    max-width: 620px;
    width: 100%;
    max-height: 92vh;
    overflow-y: auto;
    animation: popIn 0.22s ease-out;
    box-shadow: 0 28px 60px rgba(15, 23, 42, 0.35);
  }
  .albasma-mobile-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(12px);
    border-top: 1px solid var(--line);
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    z-index: 60;
    padding: 6px 4px;
  }
  .albasma-fab {
    position: fixed;
    left: 16px;
    bottom: 76px;
    z-index: 65;
    background: var(--primary);
    color: #fff;
    border: none;
    border-radius: 999px;
    padding: 12px 18px;
    font-weight: 800;
    font-size: 13px;
    box-shadow: 0 12px 26px rgba(11, 122, 158, 0.35);
    cursor: pointer;
  }
`;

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
        <div dir="rtl" style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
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
  const [offers, setOffers] = useState<OfferSlide[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('الكل');
  const [onlyDeliverable, setOnlyDeliverable] = useState<boolean>(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [pausedSlider, setPausedSlider] = useState<boolean>(false);
  const touchStartX = useRef<number | null>(null);

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [addedId, setAddedId] = useState<string>('');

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
      // ignore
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
          setProducts(
            data.products.map((row: Record<string, unknown>, idx: number) =>
              normalizeProduct(row, idx)
            )
          );
          if (Array.isArray(data.offers)) {
            setOffers(
              data.offers.map((raw: Record<string, unknown>, idx: number) => ({
                id: String(raw.id ?? idx + 1),
                title: String(raw.title ?? raw.name ?? `عرض #${idx + 1}`).trim(),
                subtitle: String(
                  raw.subtitle ?? raw.description ?? PHARMACY_CONFIG.about.tagline
                ).trim(),
                image: String(raw.image ?? '').trim(),
                badge: String(raw.badge ?? raw.discount ?? '').trim(),
                productId: String(raw.productId ?? raw.product_id ?? '').trim(),
                category: String(raw.category ?? '').trim(),
              }))
            );
          }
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

  const offerProducts = useMemo(
    () =>
      products.filter(
        (p) => (p.discountPercent && p.discountPercent > 0) || (p.oldPrice && p.oldPrice > p.price)
      ),
    [products]
  );

  const heroSlides = useMemo<OfferSlide[]>(() => {
    if (offers.length > 0) return offers;
    if (offerProducts.length > 0) {
      return offerProducts.slice(0, 6).map((p) => {
        const disc =
          p.discountPercent && p.discountPercent > 0
            ? Math.round(p.discountPercent)
            : p.oldPrice && p.oldPrice > p.price
            ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)
            : 0;
        return {
          id: p.id,
          title: p.name,
          subtitle: p.description || `${p.category} — ${toNum(p.price, 0).toFixed(2)} د.ل`,
          image: p.image,
          badge: disc > 0 ? `خصم ${disc}%` : 'عرض خاص',
          productId: p.id,
          category: p.category,
        };
      });
    }
    return [
      {
        id: 'slide-1',
        title: PHARMACY_CONFIG.name,
        subtitle: PHARMACY_CONFIG.about.tagline,
        badge: 'أصناف أصلية',
      },
      {
        id: 'slide-2',
        title: 'استشارة صيدلانية وتوصيل سريع',
        subtitle: PHARMACY_CONFIG.about.deliveryNote,
        badge: 'واتساب مباشر',
      },
    ];
  }, [offers, offerProducts]);

  useEffect(() => {
    if (slideIndex >= heroSlides.length) setSlideIndex(0);
  }, [heroSlides.length, slideIndex]);

  useEffect(() => {
    if (page !== 'home' || pausedSlider || heroSlides.length <= 1) return;
    const t = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4600);
    return () => window.clearInterval(t);
  }, [page, pausedSlider, heroSlides.length]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (page === 'bundles') {
        if (!(p.isBundle || p.category === 'الباقات')) return false;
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
    setAddedId(product.id);
    window.setTimeout(() => setAddedId((prev) => (prev === product.id ? '' : prev)), 1100);
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function openProductModal(product: Product) {
    setZoomed(false);
    setPan({ x: 50, y: 50 });
    setActiveProduct(product);
  }

  function buildWhatsAppOrder() {
    const lines = cart.map(
      (item, i) =>
        `${i + 1}. ${item.product.name} × ${item.quantity} = ${(
          toNum(item.product.price, 0) * item.quantity
        ).toFixed(2)} د.ل`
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

  const currentSlide = heroSlides[slideIndex] || heroSlides[0];
  const currentSlideImg = resolveImageSrc(currentSlide?.image);
  const linkedSlideProduct = currentSlide?.productId
    ? products.find((p) => String(p.id) === String(currentSlide.productId))
    : undefined;

  const renderProductCard = (product: Product) => {
    const imgSrc = resolveImageSrc(product.image);
    const price = toNum(product.price, 0);
    const oldPrice = toNum(product.oldPrice, 0);
    const discount =
      product.discountPercent && product.discountPercent > 0
        ? Math.round(product.discountPercent)
        : oldPrice > price && price > 0
        ? Math.round(((oldPrice - price) / oldPrice) * 100)
        : 0;
    const isAdded = addedId === product.id;

    return (
      <article key={product.id} className="albasma-card">
        {discount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 3,
              background: 'var(--danger)',
              color: '#fff',
              fontSize: 11,
              fontWeight: 800,
              padding: '3px 10px',
              borderRadius: 999,
            }}
          >
            -{discount}%
          </span>
        )}

        <div className="albasma-card-img-wrap" onClick={() => openProductModal(product)}>
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={product.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <span style={{ fontSize: 42 }}>
              {product.isBundle ? '🎁' : CATEGORY_ICONS[product.category] || '💊'}
            </span>
          )}
        </div>

        <div onClick={() => openProductModal(product)} style={{ cursor: 'pointer', flex: 1 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--primary)',
                background: '#e8f4f8',
                padding: '2px 8px',
                borderRadius: 999,
              }}
            >
              {product.category}
            </span>
            {product.unit && (
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>{product.unit}</span>
            )}
          </div>
          <h3 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 800, lineHeight: 1.35 }}>
            {product.name}
          </h3>
          {product.description && (
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: 'var(--muted)',
                lineHeight: 1.5,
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

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <strong style={{ fontSize: 17, color: 'var(--primary)' }}>
            {price > 0 ? `${price.toFixed(2)} د.ل` : 'يُحدد مع الصيدلي'}
          </strong>
          {oldPrice > price && price > 0 && (
            <span style={{ fontSize: 12, color: '#94a3b8', textDecoration: 'line-through' }}>
              {oldPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product, 1)}
            style={{
              flex: 1,
              border: 'none',
              borderRadius: 12,
              padding: '10px 12px',
              fontWeight: 800,
              fontSize: 13,
              cursor: product.inStock ? 'pointer' : 'not-allowed',
              background: !product.inStock
                ? '#cbd5e1'
                : isAdded
                ? 'var(--accent)'
                : 'var(--primary)',
              color: '#fff',
              transition: 'background 0.2s ease',
            }}
          >
            {!product.inStock ? 'غير متوفر' : isAdded ? 'تمت الإضافة ✓' : 'أضف للسلة'}
          </button>
          <span
            title={product.deliverable !== false ? 'متاح للتوصيل' : 'الاستلام من الصيدلية'}
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: product.deliverable !== false ? '#ecfdf5' : '#f1f5f9',
              color: product.deliverable !== false ? '#059669' : '#94a3b8',
              border: '1px solid #e2e8f0',
            }}
          >
            <BikeIcon size={17} />
          </span>
        </div>
      </article>
    );
  };

  const navItems: { key: PageKey; label: string; icon: string }[] = [
    { key: 'home', label: 'الرئيسية', icon: '🏠' },
    { key: 'products', label: 'المنتجات', icon: '💊' },
    { key: 'bundles', label: `الباقات (${bundleProducts.length})`, icon: '🎁' },
    { key: 'cart', label: `السلة (${cartCount})`, icon: '🛒' },
    { key: 'about', label: 'عن الصيدلية', icon: 'ℹ️' },
  ];

  return (
    <div dir="rtl" className="albasma-shell">
      <style>{STORE_STYLES}</style>

      <div
        style={{
          background: '#0f172a',
          color: '#e2e8f0',
          fontSize: 12,
          textAlign: 'center',
          padding: '7px 12px',
          fontWeight: 600,
        }}
      >
        استشارة صيدلانية فورية · أصناف أصلية · توصيل سريع داخل المنطقة
      </div>

      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div className="albasma-container" style={{ paddingTop: 12, paddingBottom: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <div
              onClick={() => setPage('home')}
              style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
            >
              <img
                src={heroLogoSrc}
                alt={PHARMACY_CONFIG.name}
                onError={() => {
                  if (heroLogoSrc !== PHARMACY_CONFIG.logoUrl) {
                    setHeroLogoSrc(PHARMACY_CONFIG.logoUrl);
                  }
                }}
                style={{ width: 46, height: 46, borderRadius: 14, objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontWeight: 900, fontSize: 17, color: 'var(--primary)' }}>
                  {PHARMACY_CONFIG.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  {PHARMACY_CONFIG.about.workingHours}
                </div>
              </div>
            </div>

            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 500 }}>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (page !== 'products' && page !== 'bundles') setPage('products');
                }}
                placeholder="ابحث عن دواء، فيتامين، أو عناية..."
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 40px 10px 14px',
                  borderRadius: 999,
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: 14,
                  outline: 'none',
                }}
              />
              <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }}>
                🔎
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8, marginRight: 'auto' }}>
              <button
                type="button"
                onClick={() =>
                  window.open(
                    buildWhatsAppUrl(`مرحباً ${PHARMACY_CONFIG.name}، أود الاستشارة مع الصيدلي.`),
                    '_blank',
                    'noopener,noreferrer'
                  )
                }
                style={{
                  background: '#25d366',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 999,
                  padding: '9px 15px',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                واتساب
              </button>
              <button
                type="button"
                onClick={() => setPage('cart')}
                style={{
                  background: 'var(--primary)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 999,
                  padding: '9px 16px',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                السلة ({cartCount})
              </button>
            </div>
          </div>

          <nav style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 10 }}>
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setPage(item.key);
                  if (item.key === 'products') setSelectedCategory('الكل');
                }}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '6px 14px',
                  fontSize: 13,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  background: page === item.key ? '#e8f4f8' : 'transparent',
                  color: page === item.key ? 'var(--primary)' : '#334155',
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="albasma-container" style={{ marginTop: 20, flex: 1 }}>
        {loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="albasma-skeleton" />
            ))}
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: 14,
              borderRadius: 16,
              marginBottom: 16,
            }}
          >
            {errorMsg}
          </div>
        )}

        {!loading && page === 'home' && (
          <div style={{ display: 'grid', gap: 28 }}>
            {/* سلايدر العروض التفاعلي */}
            <section
              className="albasma-hero"
              onMouseEnter={() => setPausedSlider(true)}
              onMouseLeave={() => setPausedSlider(false)}
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                const diff = touchStartX.current - endX;
                if (Math.abs(diff) > 40) {
                  setSlideIndex((prev) =>
                    diff > 0
                      ? (prev + 1) % heroSlides.length
                      : (prev - 1 + heroSlides.length) % heroSlides.length
                  );
                }
                touchStartX.current = null;
              }}
            >
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'grid',
                  gridTemplateColumns: currentSlideImg ? 'repeat(auto-fit, minmax(260px, 1fr))' : '1fr',
                  gap: 22,
                  alignItems: 'center',
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      background: 'rgba(255,255,255,0.2)',
                      padding: '4px 12px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 800,
                      marginBottom: 10,
                    }}
                  >
                    {currentSlide?.badge || 'عرض مميز'}
                  </span>
                  <h1 style={{ margin: '0 0 10px', fontSize: 'clamp(22px, 3.8vw, 34px)', fontWeight: 900 }}>
                    {currentSlide?.title}
                  </h1>
                  <p style={{ margin: '0 0 18px', fontSize: 15, lineHeight: 1.7, opacity: 0.95 }}>
                    {currentSlide?.subtitle}
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (linkedSlideProduct) openProductModal(linkedSlideProduct);
                        else {
                          setOnlyDiscounted(true);
                          setPage('products');
                        }
                      }}
                      style={{
                        background: '#fff',
                        color: 'var(--primary)',
                        border: 'none',
                        borderRadius: 12,
                        padding: '11px 20px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {linkedSlideProduct ? 'عرض المنتج' : 'تصفح العروض'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOnlyDiscounted(false);
                        setSelectedCategory('الكل');
                        setPage('products');
                      }}
                      style={{
                        background: 'rgba(255,255,255,0.16)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.4)',
                        borderRadius: 12,
                        padding: '11px 20px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      كل المنتجات
                    </button>
                  </div>

                  {heroSlides.length > 1 && (
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 18 }}>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                        }
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          border: '1px solid rgba(255,255,255,0.45)',
                          background: 'rgba(255,255,255,0.16)',
                          color: '#fff',
                          cursor: 'pointer',
                          fontWeight: 800,
                        }}
                      >
                        ›
                      </button>
                      {heroSlides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSlideIndex(idx)}
                          style={{
                            width: idx === slideIndex ? 24 : 9,
                            height: 9,
                            borderRadius: 999,
                            border: 'none',
                            background: idx === slideIndex ? '#fff' : 'rgba(255,255,255,0.45)',
                            cursor: 'pointer',
                            transition: 'all 0.22s ease',
                          }}
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => setSlideIndex((prev) => (prev + 1) % heroSlides.length)}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          border: '1px solid rgba(255,255,255,0.45)',
                          background: 'rgba(255,255,255,0.16)',
                          color: '#fff',
                          cursor: 'pointer',
                          fontWeight: 800,
                        }}
                      >
                        ‹
                      </button>
                    </div>
                  )}
                </div>

                {currentSlideImg && (
                  <div
                    onClick={() => linkedSlideProduct && openProductModal(linkedSlideProduct)}
                    style={{
                      background: '#fff',
                      borderRadius: 20,
                      padding: 14,
                      height: 240,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: linkedSlideProduct ? 'pointer' : 'default',
                    }}
                  >
                    <img
                      src={currentSlideImg}
                      alt={currentSlide.title}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>
                )}
              </div>
            </section>

            {/* الأقسام */}
            <section>
              <h2 style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 900 }}>تسوق حسب القسم</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(122px, 1fr))', gap: 12 }}>
                {PHARMACY_CONFIG.categories
                  .filter((c) => c !== 'الكل')
                  .map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className="albasma-cat-tile"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setSelectedSubcategory('الكل');
                        setOnlyDiscounted(false);
                        setPage('products');
                      }}
                    >
                      <span
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          background: '#e8f4f8',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 22,
                        }}
                      >
                        {CATEGORY_ICONS[cat] || '💊'}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, textAlign: 'center' }}>{cat}</span>
                    </button>
                  ))}
              </div>
            </section>

            {/* العروض */}
            {offerProducts.length > 0 && (
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>عروض وخصومات</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyDiscounted(true);
                      setPage('products');
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 800, cursor: 'pointer' }}
                  >
                    عرض الكل ←
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
                  {offerProducts.slice(0, 8).map(renderProductCard)}
                </div>
              </section>
            )}

            {/* المنتجات المختارة */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>منتجات مختارة</h2>
                <button
                  type="button"
                  onClick={() => {
                    setOnlyDiscounted(false);
                    setSelectedCategory('الكل');
                    setPage('products');
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 800, cursor: 'pointer' }}
                >
                  تصفح الكل ←
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
                {products.slice(0, 12).map(renderProductCard)}
              </div>
            </section>
          </div>
        )}

        {!loading && (page === 'products' || page === 'bundles') && (
          <section>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>
                {page === 'bundles' ? 'الباقات' : 'المنتجات'} ({filteredProducts.length})
              </h2>
              <div style={{ display: 'flex', gap: 14, fontSize: 13, fontWeight: 700 }}>
                <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                  <input type="checkbox" checked={onlyDeliverable} onChange={(e) => setOnlyDeliverable(e.target.checked)} />
                  متاح للتوصيل
                </label>
                <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                  <input type="checkbox" checked={onlyDiscounted} onChange={(e) => setOnlyDiscounted(e.target.checked)} />
                  خصومات فقط
                </label>
              </div>
            </div>

            {page !== 'bundles' && (
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 14 }}>
                {PHARMACY_CONFIG.categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSelectedSubcategory('الكل');
                    }}
                    style={{
                      border: '1px solid #cbd5e1',
                      borderRadius: 999,
                      padding: '8px 14px',
                      fontSize: 13,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                      background: selectedCategory === cat ? 'var(--primary)' : '#fff',
                      color: selectedCategory === cat ? '#fff' : '#0f172a',
                    }}
                  >
                    {CATEGORY_ICONS[cat] || ''} {cat}
                  </button>
                ))}
              </div>
            )}

            {selectedCategory === 'الأدوية' && page !== 'bundles' && (
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 16 }}>
                {PHARMACY_CONFIG.medicineSubcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSelectedSubcategory(sub)}
                    style={{
                      border: '1px solid #cbd5e1',
                      borderRadius: 10,
                      padding: '6px 12px',
                      fontSize: 13,
                      cursor: 'pointer',
                      background: selectedSubcategory === sub ? '#085a75' : '#fff',
                      color: selectedSubcategory === sub ? '#fff' : '#334155',
                    }}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
              {filteredProducts.map(renderProductCard)}
            </div>
          </section>
        )}

        {!loading && page === 'cart' && (
          <section style={{ background: '#fff', borderRadius: 22, padding: 22, border: '1px solid var(--line)', maxWidth: 760, margin: '0 auto', display: 'grid', gap: 12 }}>
            <h2 style={{ margin: 0 }}>السلة وإتمام الطلب</h2>
            {cart.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--muted)' }}>السلة فارغة حالياً.</p>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
                    <div>
                      <strong>{item.product.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{toNum(item.product.price, 0).toFixed(2)} د.ل</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button type="button" onClick={() => updateQty(item.product.id, -1)}>-</button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item.product.id, 1)}>+</button>
                    </div>
                  </div>
                ))}
                <input placeholder="الاسم الكامل" value={customerName} onChange={(e) => setCustomerName(e.target.value)} style={{ padding: 11, borderRadius: 12, border: '1px solid #cbd5e1' }} />
                <input placeholder="العنوان" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} style={{ padding: 11, borderRadius: 12, border: '1px solid #cbd5e1' }} />
                <input placeholder="ملاحظات" value={customerNotes} onChange={(e) => setCustomerNotes(e.target.value)} style={{ padding: 11, borderRadius: 12, border: '1px solid #cbd5e1' }} />
                <strong style={{ fontSize: 18 }}>الإجمالي: {cartTotal.toFixed(2)} د.ل</strong>
                <button
                  type="button"
                  onClick={buildWhatsAppOrder}
                  style={{ background: '#25d366', color: '#fff', border: 'none', borderRadius: 14, padding: 13, fontWeight: 800, cursor: 'pointer' }}
                >
                  إرسال الطلب عبر واتساب
                </button>
              </>
            )}
          </section>
        )}

        {!loading && page === 'about' && (
          <section style={{ background: '#fff', borderRadius: 22, padding: 24, border: '1px solid var(--line)', maxWidth: 740, margin: '0 auto', display: 'grid', gap: 10 }}>
            <h2 style={{ margin: 0, color: 'var(--primary)' }}>عن {PHARMACY_CONFIG.name}</h2>
            <p style={{ margin: 0 }}>{PHARMACY_CONFIG.about.tagline}</p>
            <div><strong>العنوان:</strong> {PHARMACY_CONFIG.about.address}</div>
            <div><strong>ساعات العمل:</strong> {PHARMACY_CONFIG.about.workingHours}</div>
            <div><strong>الهاتف:</strong> {PHARMACY_CONFIG.about.phoneDisplay}</div>
            <div><strong>التوصيل:</strong> {PHARMACY_CONFIG.about.deliveryNote}</div>
            <div><strong>تنبيه صيدلاني:</strong> {PHARMACY_CONFIG.about.safetyNote}</div>
          </section>
        )}
      </main>

      {cartCount > 0 && page !== 'cart' && (
        <button type="button" className="albasma-fab" onClick={() => setPage('cart')}>
          السلة ({cartCount}) · {cartTotal.toFixed(0)} د.ل
        </button>
      )}

      <nav className="albasma-mobile-nav">
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setPage(item.key)}
            style={{
              border: 'none',
              background: 'transparent',
              color: page === item.key ? 'var(--primary)' : '#475569',
              fontWeight: 800,
              fontSize: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            <span>{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>

      {activeProduct && (
        <div className="albasma-modal-backdrop" onClick={() => setActiveProduct(null)}>
          <div className="albasma-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 19, fontWeight: 900 }}>{activeProduct.name}</h3>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                style={{ border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: 10, padding: '5px 11px', cursor: 'pointer', fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            {resolveImageSrc(activeProduct.image) && (
              <div
                onMouseMove={(e) => {
                  if (!zoomed) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setPan({ x, y });
                }}
                onClick={() => setZoomed((z) => !z)}
                style={{
                  height: 330,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: '#f8fafc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: zoomed ? 'zoom-out' : 'zoom-in',
                  marginBottom: 12,
                }}
              >
                <img
                  src={resolveImageSrc(activeProduct.image)}
                  alt={activeProduct.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    transformOrigin: `${pan.x}% ${pan.y}%`,
                    transform: zoomed ? 'scale(1.85)' : 'scale(1)',
                    transition: zoomed ? 'none' : 'transform 0.25s ease',
                  }}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: 10, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
              >
                {zoomed ? 'تصغير العدسة' : 'تكبير عدسة 1.8x'}
              </button>
              {resolveImageSrc(activeProduct.image) && (
                <button
                  type="button"
                  onClick={() =>
                    window.open(resolveImageSrc(activeProduct.image), '_blank', 'noopener,noreferrer')
                  }
                  style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: 10, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  فتح بالحجم الكامل
                </button>
              )}
            </div>

            <p style={{ margin: '0 0 12px', color: '#334155', lineHeight: 1.7 }}>
              {activeProduct.description || 'لا يوجد شرح إضافي مسجل لهذا الصنف حالياً.'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <strong style={{ fontSize: 20, color: 'var(--primary)' }}>
                {toNum(activeProduct.price, 0) > 0
                  ? `${toNum(activeProduct.price, 0).toFixed(2)} د.ل`
                  : 'يُحدد مع الصيدلي'}
              </strong>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  disabled={!activeProduct.inStock}
                  onClick={() => {
                    addToCart(activeProduct, 1);
                    setActiveProduct(null);
                  }}
                  style={{
                    background: activeProduct.inStock ? 'var(--primary)' : '#cbd5e1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 12,
                    padding: '10px 18px',
                    fontWeight: 800,
                    cursor: activeProduct.inStock ? 'pointer' : 'not-allowed',
                  }}
                >
                  أضف للسلة
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      buildWhatsAppUrl(
                        `مرحباً ${PHARMACY_CONFIG.name}، أود الاستفسار عن: ${activeProduct.name}`
                      ),
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                  style={{ background: '#25d366', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 14px', fontWeight: 800, cursor: 'pointer' }}
                >
                  استفسار
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
