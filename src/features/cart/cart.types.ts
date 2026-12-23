import type { Product } from "../catalog/product.types";
export interface CartLine {
  product: Product;
  quantity: number;
  variantId?: number | null;
}
export interface CartResponse {
  items: CartLine[];
}
export interface CartEdit {
  product: Product;
  relative: boolean;
  change: number;
  expectedQuantity?: number;
}
