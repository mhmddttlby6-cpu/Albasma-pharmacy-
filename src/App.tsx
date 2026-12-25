import React, { useEffect, useMemo, useState } from 'react';
import { PHARMACY_CONFIG, CATEGORY_ICONS } from '../config';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  inStock: boolean;
  offer?: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('الكل');
  const [search, setSearch] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const url = PHARMACY_CONFIG.appsScriptExecUrl;
    if (!url) {
      setErrorMsg('رابط Google Sheets غير مضبوط في config.ts');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg('');

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data?.products;
        if (!Array.isArray(list)) {
          setErrorMsg('صيغة البيانات القادمة من Google Sheets غير صحيحة.');
          return;
        }
        setProducts(
          list.map((item: any, idx: number) => ({
            id: String(item.id ?? idx + 1),
            name: String(item.name ?? ''),
            category: String(item.category ?? 'الادوية'),
            price: Number(item.price ?? 0),
            inStock: item.inStock !== false,
            offer: item.offer ? String(item.offer) : undefined,
          }))
        );
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('تعذر جلب المنتجات من Google Sheets. تحقق من رابط النشر (/exec) وصلاحية الوصول Anyone.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        activeCategory === 'الكل' || p.category === activeCategory;
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.trim().toLowerCase()) ||
        p.category.toLowerCase().includes(search.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, search]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === id ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const sendWhatsAppOrder = () => {
    if (cart.length === 0) return;
    const lines = cart.map(
      (i) =>
        `- ${i.product.name} × ${i.quantity} (${i.product.price * i.quantity} د.ل)`
    );
    const message = [
      `مرحباً، أود طلب المنتجات التالية من ${PHARMACY_CONFIG.name}:`,
      ...lines,
      `الإجمالي: ${totalPrice} د.ل`,
    ].join('\n');

    const waUrl = `https://wa.me/${PHARMACY_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const offers = products.filter((p) => p.offer);

  return (
    <div className="page" dir="rtl">
      <header className="header">
        <h1>{PHARMACY_CONFIG.name}</h1>
        <p className="subtitle">كتالوج إلكتروني — عرض الأسعار والطلب المباشر</p>
      </header>

      {offers.length > 0 && (
        <section className="offers-banner" aria-label="العروض">
          {offers.map((item) => (
            <div key={item.id} className="offer-card">
              <span className="badge">{item.offer}</span>
              <strong>{item.name}</strong>
              <span>{item.price} د.ل</span>
            </div>
          ))}
        </section>
      )}

      <div className="controls">
        <input
          type="search"
          className="search-input"
          placeholder="ابحث عن منتج أو قسم..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="categories">
          {PHARMACY_CONFIG.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              <span className="cat-icon">{CATEGORY_ICONS[cat] ?? '📦'}</span>
              <span>{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="info-text">جاري تحميل المنتجات من Google Sheets...</p>}
      {errorMsg && <p className="info-text">{errorMsg}</p>}
      {!loading && !errorMsg && filteredProducts.length === 0 && (
        <p className="info-text">لا توجد منتجات مطابقة حالياً.</p>
      )}

      <main className="grid">
        {filteredProducts.map((product, index) => (
          <article
            key={product.id}
            className="card product-card"
            style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
          >
            <div className="card-top">
              <span className="category-tag">{product.category}</span>
              {product.offer && <span className="badge">{product.offer}</span>}
            </div>
            <h2 className="product-name">{product.name}</h2>
            <p className="price">{product.price} د.ل</p>
            <button
              type="button"
              className="add-btn add-to-cart-btn"
              disabled={!product.inStock}
              onClick={() => addToCart(product)}
            >
              {product.inStock ? 'أضف إلى السلة' : 'غير متوفر حالياً'}
            </button>
          </article>
        ))}
      </main>

      <aside className="cart">
        <h2 className={cart.length > 0 ? 'cart-bounce' : ''}>
          سلة الطلب ({cart.reduce((s, i) => s + i.quantity, 0)})
        </h2>
        {cart.length === 0 ? (
          <p className="info-text">السلة فارغة حالياً.</p>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((item) => (
                <li key={item.product.id} className="cart-item">
                  <span>{item.product.name}</span>
                  <div className="qty-controls">
                    <button type="button" onClick={() => updateQty(item.product.id, -1)}>
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => updateQty(item.product.id, 1)}>
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="cart-footer">
              <strong>الإجمالي: {totalPrice} د.ل</strong>
              <button type="button" className="wa-btn" onClick={sendWhatsAppOrder}>
                إرسال الطلب عبر واتساب
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
