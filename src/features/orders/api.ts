import { api } from "../../api";
import type {
  OrderDetail,
  OrderPage,
  OrderReceipt,
  Reorder,
} from "./order.types";
export const listOrders = (page: number) =>
  api<OrderPage>("/orders?page=" + page + "&limit=10");
export const getOrder = (id: string | number, signal: AbortSignal) =>
  api<OrderDetail>(
    "/orders/" + encodeURIComponent(id),
    "GET",
    undefined,
    {},
    signal,
  );
export const placeOrder = (
  payload: { quoteId: number; expectedTotal: number; promoCode?: string },
  key: string,
) => api<OrderReceipt>("/orders", "POST", payload, { "Idempotency-Key": key });

export function reorder(id: number, revision?: string) {
  const path = "/orders/" + id + "/reorder";
  return api<Reorder>(
    path,
    revision ? "POST" : "GET",
    revision ? { revision } : undefined,
  );
}
