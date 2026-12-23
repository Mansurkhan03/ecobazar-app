import type { CartLine } from "../../src/features/cart/cart.types";
import type { getOrder } from "../../src/features/orders/api";
import type { Quote } from "../../src/features/checkout/checkout.types";
import type { listOrders, placeOrder } from "../../src/features/orders/api";

type Detail = Awaited<ReturnType<typeof getOrder>>;
// @ts-expect-error A cart line has quantity, not qty.
export type InvalidQuantity = CartLine["qty"];
// @ts-expect-error The order API uses paymentStatus.
export type InvalidStatus = Detail["paymentState"];

type Summary = Awaited<ReturnType<typeof listOrders>>["items"][number];
type Receipt = Awaited<ReturnType<typeof placeOrder>>;
type RequiredNumber<T extends number> = T;
// @ts-expect-error Incomplete quotes have a null ID.
export type UncheckedQuote = RequiredNumber<Quote["id"]>;
// @ts-expect-error Summaries do not contain the shipping address.
export type LeakedAddress = Summary["address"];
// @ts-expect-error Returns are loaded by the detail request after placement.
export type ReceiptReturns = Receipt["returns"];
