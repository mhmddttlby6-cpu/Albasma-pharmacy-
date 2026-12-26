import { PHARMACY_CONFIG } from '../config';
import type { PriceBucket, Product } from './types';

export const DEFAULT_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzOkYjntDIQ7m29fvT_ZMwayQcMelTLMbCwYythbS-fZyUpPE1bBwIf9aUPsuhP0uQWbA/exec';

export const POPULAR_SEARCHES = [
  'روكتان 20 مجم',
  'زيراكتان 20 مجم',
  'أدازيو 100 مجم',
  'سكويت 100 مجم',
  'أوميغا 3',
  'فيتامين د3',
];

export const SECTION_BLOCKS = [
  { title: 'الأدوية', cat: 'الأدوية', style: 'banner' as const },
  { title: 'الفيتامينات والمكملات الغذائية', cat: 'الفيتامينات + المكملات الغذائية', style: 'banner' as const },
  { title: 'الجمال والعناية الشخصية', cat: 'الجمال & العناية الشخصية', style: 'strip' as const },
  { title: 'العناية بطفلك', cat: 'العناية بالطفل', style: 'strip' as const },
  { title: 'الأجهزة الطبية', cat: 'الأجهزة الطبية', style: 'strip' as const },
];

export function toNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.replace(/[^\d.-]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed) && cleaned !== '') return parsed;
  }
  return fallback;
}

export function toBool(val: unknown, fallback: boolean): boolean {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0;
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase();
    if (['true', '1', 'yes', 'نعم', 'متوفر', 'available'].includes(s)) return true;
    if (['false', '0', 'no', 'لا', 'غير متوفر', 'out'].includes(s)) return false;
  }
  return fallback;
}

export function normalizeArabic(text: string): string {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getDiscountPercent(p: { price: number; oldPrice?: number; discountPercent?: number }): number {
  if (p.discountPercent && p.discountPercent > 0) return Math.round(p.discountPercent);
  if (p.oldPrice && p.oldPrice > p.price && p.oldPrice > 0) {
    return Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
  }
  return 0;
}

export function calcCashback(price: number): number {
  const n = toNum(price, 0);
  return n > 0 ? Number((n * 0.043).toFixed(2)) : 0;
}

export function formatPrice(value: number): string {
  return `${toNum(value, 0).toFixed(2)} د.ل`;
}

export function matchesSearch(product: Product, query: string): boolean {
  const q = normalizeArabic(query);
  if (!q) return true;
  const hay = normalizeArabic(
    `${product.name} ${product.category} ${product.subcategory || ''} ${product.brand || ''} ${product.description || ''}`
  );
  return hay.includes(q);
}

export function inPriceRange(price: number, bucket: PriceBucket, minVal: string, maxVal: string): boolean {
  const p = toNum(price, 0);
  if (bucket === 'under100' && !(p < 100)) return false;
  if (bucket === '100to200' && !(p >= 100 && p <= 200)) return false;
  if (bucket === '200to300' && !(p > 200 && p <= 300)) return false;
  if (bucket === 'over300' && !(p > 300)) return false;
  const minNum = minVal.trim() !== '' ? toNum(minVal, NaN) : NaN;
  const maxNum = maxVal.trim() !== '' ? toNum(maxVal, NaN) : NaN;
  if (!Number.isNaN(minNum) && p < minNum) return false;
  if (!Number.isNaN(maxNum) && p > maxNum) return false;
  return true;
}

export function normalizeProduct(raw: Record<string, unknown>, index: number): Product {
  const price = toNum(raw.price, 0);
  const oldPriceNum = toNum(raw.oldPrice ?? raw.old_price, 0);
  const discountNum = toNum(raw.discountPercent ?? raw.discount_percent, 0);

  return {
    id: String(raw.id ?? index + 1),
    name: String(raw.name ?? '').trim() || `صنف #${index + 1}`,
    category: String(raw.category ?? 'الأدوية').trim() || 'الأدوية',
    subcategory: String(raw.subcategory ?? '').trim(),
    price,
    oldPrice: oldPriceNum > 0 ? oldPriceNum : undefined,
    discountPercent: discountNum > 0 ? discountNum : undefined,
    inStock: toBool(raw.inStock ?? raw.stock, true),
    image: String(raw.image ?? '').trim(),
    unit: String(raw.unit ?? '').trim(),
    featured: toBool(raw.featured, false),
    isBundle: toBool(raw.isBundle ?? raw.is_bundle, false),
    deliverable: toBool(raw.deliverable, true),
    description: String(raw.description ?? raw.desc ?? '').trim(),
    usage: String(raw.usage ?? '').trim(),
    brand: String(raw.brand ?? '').trim(),
    requiresPrescription: toBool(raw.requiresPrescription ?? raw.rx, false),
    isNew: toBool(raw.isNew ?? raw.new, false),
    needsCooling: toBool(raw.needsCooling ?? raw.cooling, false),
  };
}

export function resolveImageSrc(raw?: string): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:')) {
    return val;
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/?$/, '/')}${val.replace(/^\/+/, '')}`;
}

export function buildWhatsAppUrl(message: string): string {
  const phone = String(PHARMACY_CONFIG.whatsappNumber || '').replace(/[^\d]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
