import { api } from "../../api";
import type { PaginatedResponse } from "../../shared/api/types";
import type { OrderDetail, OrderSummary } from "./order.types";
export const listOrders = (page: number) =>
  api<PaginatedResponse<OrderSummary> & { page: number; limit: number }>(
    "/orders?page=" + page + "&limit=10",
  );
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
) => api<OrderDetail>("/orders", "POST", payload, { "Idempotency-Key": key });
