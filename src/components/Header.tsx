import React from 'react';
import { PHARMACY_CONFIG } from '../../config';
import type { PageKey } from '../types';

interface HeaderProps {
  logoSrc: string;
  onLogoError: () => void;
  cartCount: number;
  wishlistCount: number;
  onNavigate: (page: PageKey) => void;
  onResetHome: () => void;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  logoSrc,
  onLogoError,
  cartCount,
  wishlistCount,
  onNavigate,
  onResetHome,
  onOpenSearch,
  onOpenMenu,
}) => {
  return (
    <header className="macom-header">
      <div className="macom-container macom-header-grid">
        {/* اليمين: السلة والمفضلة */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            aria-label="السلة"
            onClick={() => onNavigate('cart')}
            className="macom-icon-btn"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span
              style={{
                position: 'absolute',
                top: -5,
                right: -5,
                background: 'var(--brand-green)',
                color: '#fff',
                borderRadius: '999px',
                minWidth: 19,
                height: 19,
                padding: '0 4px',
                fontSize: 11,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #fff',
              }}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            aria-label="المفضلة"
            onClick={() => onNavigate('wishlist')}
            className="macom-icon-btn"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill={wishlistCount > 0 ? '#dc2626' : 'none'}
              stroke={wishlistCount > 0 ? '#dc2626' : 'currentColor'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishlistCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -5,
                  right: -5,
                  background: '#dc2626',
                  color: '#fff',
                  borderRadius: '999px',
                  minWidth: 18,
                  height: 18,
                  padding: '0 4px',
                  fontSize: 10,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #fff',
                }}
              >
                {wishlistCount}
              </span>
            )}
          </button>
        </div>

        {/* المنتصف: الشعار واسم الصيدلية (مع بديل نظيف لو لم تُحمّل الصورة) */}
        <button
          type="button"
          onClick={onResetHome}
          className="macom-brand-pill"
          style={{ border: '1px solid rgba(88, 185, 39, 0.35)' }}
        >
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={PHARMACY_CONFIG.name}
              onError={onLogoError}
              style={{ height: 34, width: 'auto', borderRadius: 8, objectFit: 'contain' }}
            />
          ) : (
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: 9,
                background: 'var(--brand-green)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: 18,
              }}
            >
              +
            </span>
          )}
          <span style={{ fontWeight: 900, fontSize: 14, color: '#166534', whiteSpace: 'nowrap' }}>
            {PHARMACY_CONFIG.name}
          </span>
        </button>

        {/* اليسار: البحث والقائمة */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
          <button
            type="button"
            aria-label="بحث"
            onClick={onOpenSearch}
            className="macom-icon-btn"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="القائمة الرئيسية"
            onClick={onOpenMenu}
            className="macom-icon-btn"
            style={{
              background: 'var(--brand-green-soft)',
              borderColor: 'rgba(88, 185, 39, 0.45)',
              color: 'var(--brand-green-dark)',
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};
