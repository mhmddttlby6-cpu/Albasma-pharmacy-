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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            aria-label="السلة"
            onClick={() => onNavigate('cart')}
            style={{
              position: 'relative',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 22,
              padding: 4,
            }}
          >
            🛒
            <span
              style={{
                position: 'absolute',
                top: -2,
                right: -4,
                background: 'var(--brand-green)',
                color: '#fff',
                borderRadius: '50%',
                width: 18,
                height: 18,
                fontSize: 11,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            aria-label="المفضلة"
            onClick={() => onNavigate('wishlist')}
            style={{
              position: 'relative',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 18,
              padding: 4,
            }}
          >
            ♥
            {wishlistCount > 0 && (
              <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--brand-green-dark)' }}>
                {wishlistCount}
              </span>
            )}
          </button>
        </div>

        <div
          onClick={onResetHome}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          <img
            src={logoSrc}
            alt={PHARMACY_CONFIG.name}
            onError={onLogoError}
            style={{ height: 42, width: 'auto', borderRadius: 10, objectFit: 'contain' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            aria-label="بحث"
            onClick={onOpenSearch}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, padding: 4 }}
          >
            🔍
          </button>
          <button
            type="button"
            aria-label="القائمة الرئيسية"
            onClick={onOpenMenu}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 24,
              color: 'var(--brand-green)',
              padding: 4,
            }}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
};
