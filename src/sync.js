import { base } from "./shared/api";
import { loadCart } from "./features/cart/cart";
import { loadWishlist } from "./features/wishlist/wishlist";
export async function sync() {
  if (base) await Promise.all([loadCart(), loadWishlist()]);
}
