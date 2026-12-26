import React from 'react';
import { CATEGORY_ICONS } from '../../config';
import type { Product } from '../types';
import { formatPrice, getDiscountPercent, resolveImageSrc, toNum } from '../utils';

interface ProductCardProps {
  product: Product;
  isAdded: boolean;
  onOpen: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isAdded,
  onOpen,
  onAddToCart,
}) => {
  const imgSrc = resolveImageSrc(product.image);
  const price = toNum(product.price, 0);
  const oldPrice = toNum(product.oldPrice, 0);
  const discount = getDiscountPercent(product);

  let badgeText = '';
  let badgeBg = 'var(--brand-green)';
  if (discount > 0) {
    badgeText = `${discount}%`;
    badgeBg = 'var(--brand-red)';
  } else if (product.requiresPrescription) {
    badgeText = 'مطلوب وصفة طبية';
    badgeBg = 'var(--brand-green)';
  } else if (product.isNew) {
    badgeText = 'New';
    badgeBg = 'var(--brand-green)';
  }

  return (
    <article className="macom-card">
      <div className="macom-card-media" onClick={() => onOpen(product)}>
        {badgeText && (
          <span
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              background: badgeBg,
              color: '#fff',
              fontSize: 11,
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: '10px 0 10px 0',
              zIndex: 2,
            }}
          >
            {badgeText}
          </span>
        )}
        <button
          type="button"
          aria-label="معاينة سريعة"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(product);
          }}
          style={{
            position: 'absolute',
            bottom: 6,
            left: 6,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid var(--line)',
            background: '#f1f5f9',
            color: '#334155',
            cursor: 'pointer',
            fontSize: 15,
            zIndex: 2,
          }}
        >
          👁
        </button>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={product.name}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <span style={{ fontSize: 40 }}>{CATEGORY_ICONS[product.category] || '💊'}</span>
        )}
      </div>

      <div onClick={() => onOpen(product)} style={{ cursor: 'pointer', textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, lineHeight: 1.4, minHeight: 38 }}>
          {product.name}
        </h3>
        {product.requiresPrescription && (
          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4 }}>
            يتطلب وصفة طبية
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8 }}>
          <strong style={{ fontSize: 16, color: discount > 0 ? 'var(--brand-red)' : 'var(--ink)' }}>
            {price > 0 ? formatPrice(price) : 'يُحدد مع الصيدلي'}
          </strong>
          {oldPrice > price && price > 0 && (
            <span style={{ fontSize: 12, color: '#94a3b8', textDecoration: 'line-through' }}>
              {oldPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={!product.inStock}
        onClick={() => onAddToCart(product, 1)}
        className={`macom-add-btn ${isAdded ? 'added' : ''}`}
      >
        <span>🛒</span>
        <span>{!product.inStock ? 'غير متوفر' : isAdded ? 'تمت الإضافة' : 'أضف إلى السلة'}</span>
      </button>
    </article>
  );
};
