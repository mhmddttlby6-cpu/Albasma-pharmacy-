export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  inStock: boolean;
  image?: string;
  unit?: string;
  featured?: boolean;
  isBundle?: boolean;
  deliverable?: boolean;
  description?: string;
  usage?: string;
  brand?: string;
  requiresPrescription?: boolean;
  isNew?: boolean;
  needsCooling?: boolean;
}

export interface OfferSlide {
  id: string;
  title: string;
  subtitle: string;
  image?: string;
  badge?: string;
  productId?: string;
  category?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PageKey = 'home' | 'products' | 'search' | 'wishlist' | 'cart' | 'about';
export type PriceBucket = 'all' | 'under100' | '100to200' | '200to300' | 'over300';
