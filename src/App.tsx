import React, { useEffect, useMemo, useState } from 'react';
import { PHARMACY_CONFIG } from '../config';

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

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(PHARMACY_CONFIG.appsScriptExecUrl);
        if (!res.ok) throw new Error('فشل الاتصال بجدول البيانات');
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
      const matchCat =
        selectedCategory === 'الكل' || p.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: i.quantity + delta }
            : i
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
        backgroundColor: surface,
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        color: '#1f2937',
        paddingBottom: '88px',
      }}
    >
      {/* الهيدر */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          backgroundColor: primary,
          color: '#fff',
          padding: '12px 16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
        }}
      >
        <div
          style={{
            maxWidth: '960px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {PHARMACY_CONFIG.logoUrl && (
              <img
                src={PHARMACY_CONFIG.logoUrl}
                alt={PHARMACY_CONFIG.name}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  objectFit: 'cover',
                  backgroundColor: '#fff',
                }}
              />
            )}
            <div>
              <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
                {PHARMACY_CONFIG.name}
              </h1>
              <span style={{ fontSize: '12px', opacity: 0.9 }}>
                كتالوج المنتجات والطلب عبر واتساب
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            style={{
              backgroundColor: accent,
              color: '#fff',
              border: 'none',
              borderRadius: '999px',
              padding: '8px 14px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>السلة</span>
            {cartCount > 0 && (
              <span
                style={{
                  backgroundColor: '#fff',
                  color: accent,
                  borderRadius: '999px',
                  padding: '2px 7px',
                  fontSize: '12px',
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* البحث */}
        <div style={{ maxWidth: '960px', margin: '10px auto 0' }}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن دواء أو منتج..."
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '10px 14px',
              borderRadius: '10px',
              border: 'none',
              fontSize: '14px',
              outline: 'none',
            }}
          />
        </div>
      </header>

      <main style={{ maxWidth: '960px', margin: '0 auto', padding: '14px 12px' }}>
        {/* بانر العروض المميزة القابل للتمرير */}
        {featuredProducts.length > 0 && (
          <section style={{ marginBottom: '18px' }}>
            <h2 style={{ fontSize: '16px', margin: '0 0 10px', fontWeight: 700 }}>
              العروض المميزة
            </h2>
            <div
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
                  style={{
                    minWidth: '220px',
                    backgroundColor: '#fff',
                    borderRadius: '14px',
                    padding: '12px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                    border: `2px solid ${primary}22`,
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#fff',
                      backgroundColor: '#e11d48',
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      marginBottom: '6px',
                      fontWeight: 600,
                    }}
                  >
                    عرض خاص
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
                    {p.category} {p.unit ? `• ${p.unit}` : ''}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 800, color: primary, fontSize: '16px' }}>
                        {p.price.toFixed(2)} د.ل
                      </span>
                      {p.oldPrice && (
                        <span
                          style={{
                            textDecoration: 'line-through',
                            color: '#9ca3af',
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
                      style={{
                        backgroundColor: p.inStock ? accent : '#d1d5db',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '6px 10px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: p.inStock ? 'pointer' : 'not-allowed',
                      }}
                    >
                      {p.inStock ? 'إضافة' : 'نفذ'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* شريط الفئات */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '12px',
            marginBottom: '8px',
          }}
        >
          {(PHARMACY_CONFIG.categories || ['الكل']).map((cat: string) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  whiteSpace: 'nowrap',
                  padding: '8px 14px',
                  borderRadius: '999px',
                  border: active ? 'none' : '1px solid #d1d5db',
                  backgroundColor: active ? primary : '#fff',
                  color: active ? '#fff' : '#374151',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* حالة التحميل أو الخطأ */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            جاري تحميل المنتجات...
          </div>
        )}

        {error && (
          <div
            style={{
              textAlign: 'center',
              padding: '20px',
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              borderRadius: '12px',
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
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '12px',
            }}
          >
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                style={{
                  backgroundColor: '#fff',
                  borderRadius: '14px',
                  padding: '12px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      width: '100%',
                      height: '110px',
                      borderRadius: '10px',
                      backgroundColor: '#f3f4f6',
                      marginBottom: '8px',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#9ca3af',
                      fontSize: '12px',
                    }}
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span>بدون صورة</span>
                    )}
                  </div>

                  <div style={{ fontSize: '11px', color: primary, fontWeight: 600 }}>
                    {product.category}
                  </div>
                  <h3
                    style={{
                      margin: '4px 0',
                      fontSize: '14px',
                      fontWeight: 700,
                      lineHeight: 1.3,
                    }}
                  >
                    {product.name}
                  </h3>
                  {product.unit && (
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px' }}>
                      {product.unit}
                    </div>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginBottom: '8px',
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: '15px', color: '#111827' }}>
                      {product.price.toFixed(2)} د.ل
                    </span>
                    {product.oldPrice && (
                      <span
                        style={{
                          textDecoration: 'line-through',
                          fontSize: '12px',
                          color: '#9ca3af',
                        }}
                      >
                        {product.oldPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <button
                    disabled={!product.inStock}
                    onClick={() => addToCart(product)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: product.inStock ? primary : '#e5e7eb',
                      color: product.inStock ? '#fff' : '#6b7280',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: product.inStock ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {product.inStock ? 'أضف للسلة' : 'غير متوفر'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* نافذة السلة */}
      {isCartOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.45)',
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
              maxWidth: '520px',
              maxHeight: '80vh',
              borderRadius: '18px 18px 0 0',
              padding: '16px',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '18px' }}>سلة المشتريات</h2>
              <button
                onClick={() => setIsCartOpen(false)}
                style={{
                  border: 'none',
                  background: '#f3f4f6',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  cursor: 'pointer',
                }}
              >
                إغلاق
              </button>
            </div>

            {cart.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280', padding: '24px 0' }}>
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
                      padding: '10px 0',
                      borderBottom: '1px solid #f3f4f6',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>
                        {product.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {product.price.toFixed(2)} د.ل
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        onClick={() => updateQty(product.id, -1)}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          border: '1px solid #d1d5db',
                          background: '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: 700 }}>{quantity}</span>
                      <button
                        onClick={() => updateQty(product.id, 1)}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          border: '1px solid #d1d5db',
                          background: '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 800,
                    fontSize: '16px',
                    margin: '14px 0',
                  }}
                >
                  <span>الإجمالي</span>
                  <span>{cartTotal.toFixed(2)} د.ل</span>
                </div>

                <button
                  onClick={sendWhatsAppOrder}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: '#25D366',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '15px',
                    cursor: 'pointer',
                  }}
                >
                  إرسال الطلب عبر واتساب
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
