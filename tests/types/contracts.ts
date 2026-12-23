import type { CartLine } from "../../src/features/cart/cart.types";
import type { getOrder } from "../../src/features/orders/api";

// @ts-expect-error A cart line has quantity, not qty.
export type InvalidQuantity = CartLine["qty"];
// @ts-expect-error The order API uses paymentStatus.
export type InvalidStatus = Awaited<ReturnType<typeof getOrder>>["paymentState"];
