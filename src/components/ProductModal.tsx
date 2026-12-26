import React from 'react';
import type { Product } from '../types';
import { calcCashback, formatPrice, resolveImageSrc, toNum } from '../utils';
import { ProductCard } from './ProductCard';

interface ProductModalProps {
  product: Product;
  qty: number;
  tab: 'details' | 'reviews';
  isWishlisted: boolean;
  addedId: string;
  relatedProducts: Product[];
  suggestedProducts: Product[];
  onChangeQty: (delta: number) => void;
  onChangeTab: (tab: 'details' | 'reviews') => void;
  onToggleWishlist: (id: string) => void;
  onShare: (product: Product) => void;
  onBuyNow: (product: Product, qty: number) => void;
  onAddToCart: (product: Product, qty: number) => void;
  onOpenProduct: (product: Product) => void;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  qty,
  tab,
  isWishlisted,
  addedId,
  relatedProducts,
  suggestedProducts,
  onChangeQty,
  onChangeTab,
  onToggleWishlist,
  onShare,
  onBuyNow,
  onAddToCart,
  onOpenProduct,
  onClose,
}) => {
  const imgSrc = resolveImageSrc(product.image);
  const price = toNum(product.price, 0);
  const oldPrice = toNum(product.oldPrice, 0);
  const savings = oldPrice > price && price > 0 ? oldPrice - price : 0;

  return (
    <div className="macom-modal-backdrop" onClick={onClose}>
      <div className="macom-modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            الرئيسية &lt; {product.category}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" aria-label="مشاركة" onClick={() => onShare(product)}>
              ↗
            </button>
            <button type="button" aria-label="المفضلة" onClick={() => onToggleWishlist(product.id)}>
              {isWishlisted ? '♥' : '♡'}
            </button>
            <button type="button" aria-label="إغلاق" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        {imgSrc && (
          <img
            src={imgSrc}
            alt={product.name}
            style={{ width: '100%', maxHeight: 280, objectFit: 'contain', marginBottom: 12 }}
          />
        )}

        <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 900 }}>{product.name}</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
          <strong style={{ fontSize: 22, color: 'var(--brand-red)' }}>
            {price > 0 ? formatPrice(price) : 'يُحدد مع الصيدلي'}
          </strong>
          {savings > 0 && (
            <>
              <span style={{ textDecoration: 'line-through', color: '#94a3b8' }}>
                {oldPrice.toFixed(2)}
              </span>
              <span
                style={{
                  background: '#fee2e2',
                  color: 'var(--brand-red)',
                  padding: '3px 10px',
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                وفّر {formatPrice(savings)}
              </span>
            </>
          )}
        </div>

        <div
          style={{
            fontSize: 13,
            color: product.inStock ? '#16a34a' : '#dc2626',
            fontWeight: 700,
            marginBottom: 10,
          }}
        >
          ● {product.inStock ? 'متوفر' : 'غير متوفر'}
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button
            type="button"
            onClick={() => onChangeTab('details')}
            style={{
              background: tab === 'details' ? 'var(--brand-green)' : '#f1f5f9',
              color: tab === 'details' ? '#fff' : '#334155',
              border: 'none',
              borderRadius: 8,
              padding: '8px 16px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            التفاصيل
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('reviews')}
            style={{
              background: tab === 'reviews' ? 'var(--brand-green)' : '#f1f5f9',
              color: tab === 'reviews' ? '#fff' : '#334155',
              border: 'none',
              borderRadius: 8,
              padding: '8px 16px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            التقييمات
          </button>
        </div>

        {tab === 'details' ? (
          <div style={{ fontSize: 14, lineHeight: 1.8, color: '#334155', marginBottom: 14 }}>
            <div>
              <strong>وصف المنتج:</strong> {product.description || 'لا يوجد وصف إضافي مسجل.'}
            </div>
            {product.usage && (
              <div>
                <strong>إرشادات الاستخدام:</strong> {product.usage}
              </div>
            )}
            <div>
              <strong>التصنيف:</strong> {product.category}
            </div>
            {product.brand && (
              <div>
                <strong>العلامة التجارية:</strong> {product.brand}
              </div>
            )}
            <div>
              <strong>الوحدة:</strong> {product.unit || '—'}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 14 }}>
            لا توجد تقييمات مسجلة لهذا الصنف بعد.
          </div>
        )}

        <div
          style={{
            background: '#f3f4f6',
            borderRadius: 10,
            padding: '10px 14px',
            fontSize: 13,
            fontWeight: 700,
            marginBottom: 14,
          }}
        >
          ★ اكسب +{calcCashback(price)} د.ل كاش باك تقديري عند الشراء
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
          <button type="button" onClick={() => onChangeQty(-1)} style={{ width: 42, height: 42 }}>
            -
          </button>
          <span style={{ fontWeight: 800, minWidth: 24, textAlign: 'center' }}>{qty}</span>
          <button type="button" onClick={() => onChangeQty(1)} style={{ width: 42, height: 42 }}>
            +
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button
            type="button"
            onClick={() => onBuyNow(product, qty)}
            style={{
              background: '#fff',
              color: 'var(--brand-green-dark)',
              border: '1.5px solid var(--brand-green)',
              borderRadius: 10,
              padding: 11,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            اشترِ الآن
          </button>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => {
              onAddToCart(product, qty);
              onClose();
            }}
            style={{
              background: 'var(--brand-green)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              padding: 11,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            أضف إلى السلة
          </button>
        </div>

        {relatedProducts.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900 }}>منتجات مشابهة</h3>
            <div className="macom-products-grid">
              {relatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  isAdded={addedId === p.id}
                  onOpen={onOpenProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </div>
        )}

        {suggestedProducts.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900 }}>قد يعجبك أيضاً</h3>
            <div className="macom-products-grid">
              {suggestedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  isAdded={addedId === p.id}
                  onOpen={onOpenProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
