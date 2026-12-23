import type { OrderDetail } from "./order.types";
import type { ApiError } from "../../shared/api/types";
export function nextCheck(order: OrderDetail): number | null {
  if (order.paymentStatus === "pending") return 5000;
  if (["placed", "packing", "shipped"].includes(order.status)) return 30000;
  if (
    order.returns?.some((r) =>
      ["pending", "requested", "approved", "received"].includes(r.status),
    ) ||
    order.refunds?.some((r) => r.status === "pending")
  )
    return 30000;
  return null;
}

export function retryDelay(
  error: Partial<Pick<ApiError, "status" | "retryAfter">>,
  failures: number,
): number | null {
  const { status, retryAfter } = error;
  if (status && status !== 408 && status !== 429 && status < 500) return null;
  const delay = [5000, 10000, 20000, 30000][failures] ?? 60000;
  if (!retryAfter) return delay;
  const wait = /^\d+$/.test(retryAfter)
    ? Number(retryAfter) * 1000
    : Date.parse(retryAfter) - Date.now();
  return Number.isFinite(wait) ? Math.max(delay, wait) : delay;
}
