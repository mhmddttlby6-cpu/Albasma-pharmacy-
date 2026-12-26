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
  let badgeBg = 'linear-gradient(90deg, var(--brand-green-dark) 0%, var(--brand-green) 100%)';
  if (discount > 0) {
    badgeText = `${discount}%-`;
    badgeBg = 'linear-gradient(90deg, #b91c1c 0%, var(--brand-red) 100%)';
  } else if (product.requiresPrescription) {
    badgeText = 'وصفة طبية';
    badgeBg = 'linear-gradient(90deg, #0f766e 0%, #0d9488 100%)';
  } else if (product.isNew) {
    badgeText = 'جديد';
  }

  return (
    <article className="macom-card">
      <div className="macom-card-media" onClick={() => onOpen(product)}>
        {badgeText && (
          <span
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              background: badgeBg,
              color: '#fff',
              fontSize: 11,
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: '999px',
              zIndex: 2,
              boxShadow: '0 4px 10px rgba(15, 23, 42, 0.14)',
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
            bottom: 8,
            left: 8,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid var(--line)',
            background: 'rgba(255, 255, 255, 0.95)',
            color: '#1e293b',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            boxShadow: '0 4px 10px rgba(15, 23, 42, 0.08)',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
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
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 20,
              background: 'var(--brand-green-soft)',
              border: '1px solid rgba(88, 185, 39, 0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 34,
            }}
          >
            {CATEGORY_ICONS[product.category] || '💊'}
          </div>
        )}
      </div>

      <div onClick={() => onOpen(product)} style={{ cursor: 'pointer', textAlign: 'center' }}>
        <h3
          style={{
            margin: '0 0 4px',
            fontSize: 13.5,
            fontWeight: 800,
            color: 'var(--ink)',
            lineHeight: 1.45,
            minHeight: 38,
          }}
        >
          {product.name}
        </h3>

        {product.requiresPrescription && (
          <div
            style={{
              display: 'inline-block',
              fontSize: 10.5,
              fontWeight: 700,
              color: '#0f766e',
              background: '#f0fdfa',
              border: '1px solid #99f6e4',
              borderRadius: 999,
              padding: '1px 8px',
              marginBottom: 5,
            }}
          >
            يتطلب وصفة طبية
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8 }}>
          <strong
            style={{
              fontSize: 16,
              fontWeight: 900,
              color: discount > 0 ? 'var(--brand-red)' : 'var(--brand-green-dark)',
            }}
          >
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
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        <span>{!product.inStock ? 'غير متوفر' : isAdded ? 'تمت الإضافة' : 'أضف إلى السلة'}</span>
      </button>
    </article>
  );
};
