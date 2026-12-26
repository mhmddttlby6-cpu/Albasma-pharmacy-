import React from 'react';
import type { PriceBucket } from '../types';
import { normalizeArabic } from '../utils';

interface FilterDrawerProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  filterCatSearch: string;
  onFilterCatSearch: (val: string) => void;
  priceBucket: PriceBucket;
  onPriceBucket: (bucket: PriceBucket) => void;
  minPrice: string;
  maxPrice: string;
  onMinPrice: (val: string) => void;
  onMaxPrice: (val: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  filterCatSearch,
  onFilterCatSearch,
  priceBucket,
  onPriceBucket,
  minPrice,
  maxPrice,
  onMinPrice,
  onMaxPrice,
  onReset,
  onClose,
}) => {
  const visibleCategories = categories.filter((c) =>
    normalizeArabic(c).includes(normalizeArabic(filterCatSearch))
  );

  return (
    <div className="macom-drawer-backdrop" onClick={onClose}>
      <aside className="macom-drawer" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>فئات المنتجات</strong>
          <button type="button" onClick={onClose}>✕</button>
        </div>

        <input
          placeholder="ابحث..."
          value={filterCatSearch}
          onChange={(e) => onFilterCatSearch(e.target.value)}
          style={{ padding: 10, borderRadius: 10, border: '1px solid var(--line)' }}
        />

        <div style={{ display: 'grid', gap: 8 }}>
          {visibleCategories.map((cat) => (
            <label
              key={cat}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              <span>{cat}</span>
              <input
                type="checkbox"
                checked={selectedCategory === cat}
                onChange={() => onSelectCategory(cat)}
              />
            </label>
          ))}
        </div>

        <strong>السعر</strong>
        <div style={{ display: 'grid', gap: 8, fontSize: 14 }}>
          {[
            { id: 'under100' as PriceBucket, label: 'أقل من 100 د.ل' },
            { id: '100to200' as PriceBucket, label: '100 إلى 200 د.ل' },
            { id: '200to300' as PriceBucket, label: '200 إلى 300 د.ل' },
            { id: 'over300' as PriceBucket, label: 'أكثر من 300 د.ل' },
          ].map((b) => (
            <label key={b.id} style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}>
              <span>{b.label}</span>
              <input
                type="radio"
                name="priceBucket"
                checked={priceBucket === b.id}
                onChange={() => onPriceBucket(b.id)}
              />
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            placeholder="من"
            value={minPrice}
            onChange={(e) => onMinPrice(e.target.value)}
            style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}
          />
          <span>-</span>
          <input
            placeholder="إلى"
            value={maxPrice}
            onChange={(e) => onMaxPrice(e.target.value)}
            style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}
          />
        </div>

        <button type="button" className="macom-filter-btn" onClick={onReset}>
          إعادة ضبط الفلاتر
        </button>
      </aside>
    </div>
  );
};
