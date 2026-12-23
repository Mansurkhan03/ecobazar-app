import type { Product } from "./product.types";
type OfferSource = Pick<
  Product,
  "unit" | "stock" | "variantId" | "variantLabel" | "sku"
> &
  Partial<Pick<Product, "variants">>;
// The API orders active packs by default first, then sortOrder and id.
export function productOffer<T extends OfferSource>(
  product: T,
  choice?: number,
) {
  if (!product?.variants) return product;
  const variants = product.variants.filter((v) => v.isActive !== false);
  const pack =
    variants.find((v) => v.id === choice && v.stockQuantity > 0) ??
    variants.find((v) => v.stockQuantity > 0) ??
    variants[0];
  if (!pack) return { ...product, variants, stock: 0 };
  return {
    ...product,
    variants,
    variantId: pack.id,
    variantLabel: pack.label,
    sku: pack.sku,
    price: pack.price,
    stock: pack.stockQuantity,
    unit: pack.unit ?? product.unit,
  };
}
