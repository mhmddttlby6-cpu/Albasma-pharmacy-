import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { FilterDrawer } from './components/FilterDrawer';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { MACOM_STYLES } from './styles';
import type { CartItem, OfferSlide, PageKey, PriceBucket, Product } from './types';
import {
  buildWhatsAppUrl,
  DEFAULT_SCRIPT_URL,
  formatPrice,
  getDiscountPercent,
  inPriceRange,
  matchesSearch,
  normalizeProduct,
  POPULAR_SEARCHES,
  resolveImageSrc,
  SECTION_BLOCKS,
  toNum,
} from './utils';

interface PharmacyConfigShape {
  name: string;
  logoUrl: string;
  whatsappNumber: string;
  categories: string[];
  appScriptExecUrl: string;
  about: {
    tagline: string;
    address: string;
    workingHours: string;
    deliveryNote: string;
    phoneDisplay: string;
    safetyNote: string;
  };
}

const FALLBACK_CONFIG: PharmacyConfigShape = {
  name: 'صيدلية البسمة المركزية',
  logoUrl: '',
  whatsappNumber: '',
  categories: [],
  appScriptExecUrl: '',
  about: {
    tagline: 'رعاية صيدلانية موثوقة وأصناف أصلية',
    address: 'ليبيا',
    workingHours: 'يومياً من 9:00 صباحاً حتى 11:00 مساءً',
    deliveryNote: 'توصيل سريع داخل المنطقة',
    phoneDisplay: '',
    safetyNote: 'يرجى استشارة الصيدلي قبل استخدام الأدوية.',
  },
};

function readPharmacyConfig(): PharmacyConfigShape {
  const globModules = import.meta.glob('./config.{ts,tsx,js,jsx}', { eager: true }) as Record<
    string,
    { PHARMACY_CONFIG?: Partial<PharmacyConfigShape> }
  >;
  const firstKey = Object.keys(globModules)[0];
  const cfg = firstKey ? globModules[firstKey]?.PHARMACY_CONFIG : undefined;
  if (!cfg) return FALLBACK_CONFIG;

  return {
    ...FALLBACK_CONFIG,
    ...cfg,
    about: {
      ...FALLBACK_CONFIG.about,
      ...(cfg.about || {}),
    },
  };
}

const PHARMACY_CONFIG = readPharmacyConfig();
const FALLBACK_LOGO_SRC = `${(import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')}logo.png`;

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

function PharmacyApp() {
  const [page, setPage] = useState<PageKey>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [offers, setOffers] = useState<OfferSlide[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string>('');

  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [filterCatSearch, setFilterCatSearch] = useState<string>('');
  const [priceBucket, setPriceBucket] = useState<PriceBucket>('all');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [slideIndex, setSlideIndex] = useState<number>(0);
  const touchStartX = useRef<number | null>(null);

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState<number>(1);
  const [modalTab, setModalTab] = useState<'details' | 'reviews'>('details');
  const [addedId, setAddedId] = useState<string>('');
  const [logoSrc, setLogoSrc] = useState<string>(PHARMACY_CONFIG.logoUrl || FALLBACK_LOGO_SRC);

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

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('albasma_wishlist_v1');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });

  const [customerName, setCustomerName] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem('albasma_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('albasma_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const scriptUrl = PHARMACY_CONFIG.appScriptExecUrl || DEFAULT_SCRIPT_URL;

    async function loadData() {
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

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? '' : cur)), 2200);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + toNum(item.quantity, 0), 0),
    [cart]
  );

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + toNum(item.product.price, 0) * toNum(item.quantity, 0),
        0
      ),
    [cart]
  );

  const wishlistSet = useMemo(() => new Set(wishlist), [wishlist]);

  const categoriesList = useMemo(() => {
    const base = [
      'الأدوية',
      'الفيتامينات + المكملات الغذائية',
      'الجمال & العناية الشخصية',
      'العناية بالطفل',
      'الأجهزة الطبية',
      'صيدلية',
      'يتطلب تبريد',
    ];
    const fromCfg = (PHARMACY_CONFIG.categories || []).filter((c) => c && c !== 'الكل');
    return ['الكل', ...Array.from(new Set([...fromCfg, ...base]))];
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'الكل' && p.category !== selectedCategory) return false;
      if (!inPriceRange(p.price, priceBucket, minPrice, maxPrice)) return false;
      if (searchQuery.trim() && !matchesSearch(p, searchQuery)) return false;
      return true;
    });
  }, [products, selectedCategory, priceBucket, minPrice, maxPrice, searchQuery]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return products.filter((p) => matchesSearch(p, searchQuery));
  }, [products, searchQuery]);

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return products
      .filter((p) => p.id !== activeProduct.id && p.category === activeProduct.category)
      .slice(0, 4);
  }, [products, activeProduct]);

  const suggestedProducts = useMemo(() => {
    if (!activeProduct) return [];
    const excluded = new Set([activeProduct.id, ...relatedProducts.map((p) => p.id)]);
    return products.filter((p) => !excluded.has(p.id)).slice(0, 4);
  }, [products, activeProduct, relatedProducts]);

  const heroSlides = useMemo<OfferSlide[]>(() => {
    if (offers.length > 0) return offers;
    const discounted = products.filter((p) => getDiscountPercent(p) > 0);
    if (discounted.length > 0) {
      return discounted.slice(0, 5).map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: p.description || `${PHARMACY_CONFIG.name} — ${formatPrice(p.price)}`,
        image: p.image,
        badge: `خصم ${getDiscountPercent(p)}%`,
        productId: p.id,
        category: p.category,
      }));
    }
    return [
      {
        id: 'hero-1',
        title: `${PHARMACY_CONFIG.name} تسعد بخدمتكم`,
        subtitle: PHARMACY_CONFIG.about.tagline,
        badge: 'استشارات صيدلانية',
      },
    ];
  }, [offers, products]);

  function toggleWishlist(id: string) {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function addToCart(product: Product, qty = 1) {
    const safeQty = Math.max(1, qty);
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + safeQty } : i));
      }
      return [...prev, { product, quantity: safeQty }];
    });
    setAddedId(product.id);
    showToast(`تمت إضافة ${product.name} إلى السلة`);
    window.setTimeout(() => setAddedId((cur) => (cur === product.id ? '' : cur)), 1000);
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function openProduct(p: Product) {
    setModalQty(1);
    setModalTab('details');
    setActiveProduct(p);
  }

  async function shareProduct(p: Product) {
    const shareText = `${p.name} — ${formatPrice(p.price)} | ${PHARMACY_CONFIG.name}`;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: p.name, text: shareText, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard?.writeText(`${shareText} ${shareUrl}`);
      showToast('تم نسخ رابط المنتج');
    } catch {
      showToast('تعذر مشاركة الرابط');
    }
  }

  function sendWhatsAppOrder(singleProduct?: Product, qty = 1) {
    const lines = singleProduct
      ? [`1. ${singleProduct.name} × ${qty} = ${formatPrice(toNum(singleProduct.price, 0) * qty)}`]
      : cart.map(
          (i, idx) =>
            `${idx + 1}. ${i.product.name} × ${i.quantity} = ${formatPrice(
              toNum(i.product.price, 0) * i.quantity
            )}`
        );
    const totalVal = singleProduct ? toNum(singleProduct.price, 0) * qty : cartTotal;
    const msg = [
      `طلب من ${PHARMACY_CONFIG.name}`,
      customerName ? `الاسم: ${customerName}` : '',
      customerAddress ? `العنوان: ${customerAddress}` : '',
      ...lines,
      `الإجمالي: ${formatPrice(totalVal)}`,
      customerNotes ? `ملاحظات: ${customerNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  }

  const currentSlide = heroSlides[slideIndex] || heroSlides[0];
  const currentSlideImg = resolveImageSrc(currentSlide?.image);

  return (
    <div dir="rtl" className="macom-shell">
      <style>{MACOM_STYLES}</style>

      <Header
        logoSrc={logoSrc}
        onLogoError={() => {
          if (logoSrc !== FALLBACK_LOGO_SRC && PHARMACY_CONFIG.logoUrl) {
            setLogoSrc(FALLBACK_LOGO_SRC);
          } else {
            setLogoSrc('');
          }
        }}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onNavigate={setPage}
        onResetHome={() => {
          setSelectedCategory('الكل');
          setPage('home');
        }}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
      />

      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            top: 78,
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#166534',
            color: '#fff',
            padding: '8px 16px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 800,
            zIndex: 95,
            boxShadow: '0 8px 20px rgba(0,0,0,0.18)',
          }}
        >
          {toastMsg}
        </div>
      )}

      <main className="macom-container" style={{ paddingTop: 14, flex: 1 }}>
        {loading && (
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--muted)' }}>
            جارٍ تحميل المنتجات...
          </div>
        )}
        {errorMsg && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: 14,
              borderRadius: 12,
              marginBottom: 14,
            }}
          >
            {errorMsg}
          </div>
        )}

        {!loading && page === 'home' && (
          <>
            <section
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const diff =
                  touchStartX.current - (e.changedTouches[0]?.clientX ?? touchStartX.current);
                if (Math.abs(diff) > 40) {
                  setSlideIndex((i) =>
                    diff > 0
                      ? (i + 1) % heroSlides.length
                      : (i - 1 + heroSlides.length) % heroSlides.length
                  );
                }
                touchStartX.current = null;
              }}
              style={{
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid var(--line)',
                background: 'linear-gradient(120deg, #e8f6e2 0%, #ffffff 55%, #dff2d7 100%)',
                padding: 20,
                display: 'grid',
                gridTemplateColumns: currentSlideImg
                  ? 'repeat(auto-fit, minmax(240px, 1fr))'
                  : '1fr',
                gap: 16,
                alignItems: 'center',
              }}
            >
              <div>
                <span
                  style={{
                    background: 'var(--brand-green)',
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {currentSlide?.badge || PHARMACY_CONFIG.name}
                </span>
                <h1 style={{ margin: '10px 0 6px', fontSize: 26, fontWeight: 900, color: '#166534' }}>
                  {currentSlide?.title}
                </h1>
                <p style={{ margin: '0 0 14px', color: 'var(--muted)', fontSize: 14 }}>
                  {currentSlide?.subtitle}
                </p>
                <button type="button" onClick={() => setPage('products')} className="macom-filter-btn">
                  تصفح جميع المنتجات
                </button>
              </div>
              {currentSlideImg && (
                <img
                  src={currentSlideImg}
                  alt={currentSlide?.title || PHARMACY_CONFIG.name}
                  style={{ width: '100%', maxHeight: 230, objectFit: 'contain' }}
                />
              )}
            </section>

            <section className="macom-trust-grid">
              <div className="macom-trust-card">
                <div style={{ fontSize: 24, color: 'var(--brand-green)' }}>💬</div>
                <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4 }}>استشارات صيدلانية</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {PHARMACY_CONFIG.about.workingHours}
                </div>
              </div>
              <div className="macom-trust-card">
                <div style={{ fontSize: 24, color: 'var(--brand-green)' }}>🚚</div>
                <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4 }}>توصيل سريع</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {PHARMACY_CONFIG.about.deliveryNote}
                </div>
              </div>
              <div className="macom-trust-card">
                <div style={{ fontSize: 24, color: 'var(--brand-green)' }}>💰</div>
                <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4 }}>أسعار موفّرة</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>أصناف أصلية وموثوقة</div>
              </div>
            </section>

            {SECTION_BLOCKS.map((sec, idx) => {
              const items = products.filter((p) => p.category === sec.cat);
              const list = items.length > 0 ? items : products.slice(idx * 2, idx * 2 + 4);
              return (
                <section key={sec.cat} style={{ marginBottom: 24 }}>
                  <div
                    className={
                      sec.style === 'banner' ? 'macom-section-banner' : 'macom-section-strip'
                    }
                    onClick={() => {
                      setSelectedCategory(sec.cat);
                      setPage('products');
                    }}
                  >
                    <span
                      style={{
                        color: sec.style === 'banner' ? '#166534' : '#fff',
                        fontWeight: 900,
                        fontSize: 18,
                      }}
                    >
                      {sec.title}
                    </span>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        color: sec.style === 'banner' ? 'var(--brand-green-dark)' : '#fff',
                      }}
                    >
                      عرض الكل ←
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 10,
                    }}
                  >
                    <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>{sec.title}</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(sec.cat);
                        setPage('products');
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        borderBottom: '2px solid var(--brand-green)',
                        fontWeight: 800,
                        cursor: 'pointer',
                        paddingBottom: 2,
                      }}
                    >
                      عرض الكل
                    </button>
                  </div>
                  <div className="macom-products-grid">
                    {list.slice(0, 4).map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        isAdded={addedId === p.id}
                        onOpen={openProduct}
                        onAddToCart={addToCart}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        )}

        {!loading && page === 'products' && (
          <section>
            <h1 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 900 }}>{selectedCategory}</h1>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
              الرئيسية &lt; {selectedCategory}
            </div>
            <div style={{ marginBottom: 16 }}>
              <button type="button" className="macom-filter-btn" onClick={() => setFilterOpen(true)}>
                <span>⏷</span>
                <span>التصفية والفلترة</span>
              </button>
            </div>
            <div className="macom-products-grid">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  isAdded={addedId === p.id}
                  onOpen={openProduct}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </section>
        )}

        {!loading && page === 'wishlist' && (
          <section>
            <h1 style={{ margin: '0 0 14px', fontSize: 24, fontWeight: 900 }}>المفضلة</h1>
            <div className="macom-products-grid">
              {products
                .filter((p) => wishlistSet.has(p.id))
                .map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isAdded={addedId === p.id}
                    onOpen={openProduct}
                    onAddToCart={addToCart}
                  />
                ))}
            </div>
          </section>
        )}

        {!loading && page === 'cart' && (
          <section style={{ display: 'grid', gap: 16, maxWidth: 820 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>سلة المشتريات ({cartCount})</h1>
            {cart.map((item) => (
              <div
                key={item.product.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: '1px solid var(--line)',
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <strong>{item.product.name}</strong>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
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
              placeholder="الاسم الكامل"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              style={{ padding: 11, borderRadius: 10, border: '1px solid var(--line)' }}
            />
            <input
              placeholder="العنوان / المنطقة"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              style={{ padding: 11, borderRadius: 10, border: '1px solid var(--line)' }}
            />
            <input
              placeholder="ملاحظات"
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              style={{ padding: 11, borderRadius: 10, border: '1px solid var(--line)' }}
            />
            <div style={{ fontSize: 18, fontWeight: 900 }}>الإجمالي: {formatPrice(cartTotal)}</div>
            <button
              type="button"
              onClick={() => sendWhatsAppOrder()}
              disabled={cart.length === 0}
              className="macom-filter-btn"
              style={{ justifyContent: 'center' }}
            >
              إرسال الطلب عبر واتساب
            </button>
          </section>
        )}

        {!loading && page === 'about' && (
          <section style={{ border: '1px solid var(--line)', borderRadius: 16, padding: 20, maxWidth: 720 }}>
            <h1 style={{ margin: '0 0 8px' }}>{PHARMACY_CONFIG.name}</h1>
            <p>{PHARMACY_CONFIG.about.tagline}</p>
            <div>
              <strong>العنوان:</strong> {PHARMACY_CONFIG.about.address}
            </div>
            <div>
              <strong>ساعات العمل:</strong> {PHARMACY_CONFIG.about.workingHours}
            </div>
            <div>
              <strong>تنبيه:</strong> {PHARMACY_CONFIG.about.safetyNote}
            </div>
          </section>
        )}
      </main>

      <footer
        style={{
          background: '#f8fafc',
          borderTop: '2px solid var(--brand-green)',
          padding: '28px 0',
          marginTop: 32,
        }}
      >
        <div className="macom-container" style={{ textAlign: 'center', display: 'grid', gap: 10 }}>
          <div style={{ fontWeight: 900, fontSize: 20, color: '#166534' }}>
            {PHARMACY_CONFIG.name} تسعد بخدمتكم
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 16,
              flexWrap: 'wrap',
              fontSize: 13,
            }}
          >
            <button
              type="button"
              onClick={() => setPage('about')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              عن الصيدلية
            </button>
            <button
              type="button"
              onClick={() => setPage('products')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              المنتجات
            </button>
            <button
              type="button"
              onClick={() => setPage('wishlist')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              المفضلة
            </button>
            <button
              type="button"
              onClick={() => setPage('cart')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              السلة
            </button>
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            {PHARMACY_CONFIG.about.address} · {PHARMACY_CONFIG.about.phoneDisplay}
          </div>
        </div>
      </footer>

      <div className="macom-float-stack">
        <button
          type="button"
          onClick={() => setPage('about')}
          aria-label="مساعدة"
          style={{
            width: 46,
            height: 46,
            borderRadius: '50%',
            border: 'none',
            background: 'var(--brand-green)',
            color: '#fff',
            fontSize: 20,
            fontWeight: 900,
            cursor: 'pointer',
          }}
        >
          ؟
        </button>
        <button
          type="button"
          onClick={() =>
            window.open(buildWhatsAppUrl(`مرحباً ${PHARMACY_CONFIG.name}`), '_blank', 'noopener,noreferrer')
          }
          aria-label="واتساب"
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            border: 'none',
            background: '#25d366',
            color: '#fff',
            fontSize: 24,
            cursor: 'pointer',
          }}
        >
          💬
        </button>
      </div>

      <nav className="macom-mobile-bar">
        {[
          { k: 'home' as PageKey, l: 'الرئيسية', i: '🏠' },
          { k: 'products' as PageKey, l: 'الأقسام', i: '💊' },
          { k: 'wishlist' as PageKey, l: 'المفضلة', i: '♥' },
          { k: 'cart' as PageKey, l: `السلة (${cartCount})`, i: '🛒' },
          { k: 'about' as PageKey, l: 'عنا', i: 'ℹ️' },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setPage(t.k)}
            style={{
              background: 'none',
              border: 'none',
              color: page === t.k ? 'var(--brand-green-dark)' : 'var(--muted)',
              fontWeight: 800,
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            <div>{t.i}</div>
            <div>{t.l}</div>
          </button>
        ))}
      </nav>

      {filterOpen && (
        <FilterDrawer
          categories={categoriesList}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          filterCatSearch={filterCatSearch}
          onFilterCatSearch={setFilterCatSearch}
          priceBucket={priceBucket}
          onPriceBucket={setPriceBucket}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPrice={setMinPrice}
          onMaxPrice={setMaxPrice}
          onReset={() => {
            setPriceBucket('all');
            setMinPrice('');
            setMaxPrice('');
            setSelectedCategory('الكل');
          }}
          onClose={() => setFilterOpen(false)}
        />
      )}

      {menuOpen && (
        <div className="macom-drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <aside className="macom-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>القائمة الرئيسية</strong>
              <button type="button" onClick={() => setMenuOpen(false)}>
                ✕
              </button>
            </div>
            {categoriesList.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(cat === 'الكل' ? 'home' : 'products');
                  setMenuOpen(false);
                }}
                style={{
                  textAlign: 'right',
                  background: 'none',
                  border: 'none',
                  borderBottom: '1px solid var(--line)',
                  padding: '12px 4px',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            ))}
          </aside>
        </div>
      )}

      {searchOpen && (
        <div className="macom-drawer-backdrop" onClick={() => setSearchOpen(false)}>
          <aside
            className="macom-drawer"
            style={{ width: '100%', maxWidth: 680 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                autoFocus
                placeholder="ابحث..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 12,
                  border: '2px solid var(--brand-green)',
                  fontSize: 15,
                }}
              />
              <button type="button" onClick={() => setSearchOpen(false)}>
                ✕
              </button>
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--muted)', marginBottom: 8 }}>
                التصنيفات الأكثر بحثاً
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['الأدوية', 'يتطلب تبريد', 'الجمال & العناية الشخصية'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(c);
                      setSearchOpen(false);
                      setPage('products');
                    }}
                    style={{
                      background: '#f1f5f9',
                      border: 'none',
                      borderRadius: 999,
                      padding: '6px 14px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--muted)', marginBottom: 8 }}>
                الأكثر بحثاً
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSearchQuery(term)}
                    style={{
                      textAlign: 'right',
                      background: 'none',
                      border: 'none',
                      padding: '6px 2px',
                      fontSize: 14,
                      color: '#334155',
                      cursor: 'pointer',
                    }}
                  >
                    🔍 {term}
                  </button>
                ))}
              </div>
            </div>

            {searchQuery.trim() && (
              <div className="macom-products-grid">
                {searchResults.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isAdded={addedId === p.id}
                    onOpen={openProduct}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          qty={modalQty}
          tab={modalTab}
          isWishlisted={wishlistSet.has(activeProduct.id)}
          addedId={addedId}
          relatedProducts={relatedProducts}
          suggestedProducts={suggestedProducts}
          onChangeQty={(delta) => setModalQty((q) => Math.max(1, q + delta))}
          onChangeTab={setModalTab}
          onToggleWishlist={toggleWishlist}
          onShare={shareProduct}
          onBuyNow={(p, q) => sendWhatsAppOrder(p, q)}
          onAddToCart={addToCart}
          onOpenProduct={openProduct}
          onClose={() => setActiveProduct(null)}
        />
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
