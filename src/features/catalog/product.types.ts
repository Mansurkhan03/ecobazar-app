export interface Variant {
  id: number;
  productId: number;
  sku: string;
  label: string;
  unit: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number | null;
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
}
export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  currency: string;
  images: string[];
  variantId?: number | null;
  variantLabel?: string | null;
  variants?: Variant[];
}
