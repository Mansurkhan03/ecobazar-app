import type { OrderReceipt } from "./order.types";
export function paymentState(order: Pick<OrderReceipt, "paymentStatus">) {
  switch (order.paymentStatus) {
    case "pending":
      return "Pending payment";
    case "paid":
      return "Paid";
    case "refunded":
      return "Refunded";
    case "cancelled":
      return "Cancelled";
    default:
      return order.paymentStatus;
  }
}

export function paymeUrl(order: OrderReceipt) {
  if (order.payment !== "payme" || order.paymentStatus !== "pending") return "";
  const host = order.paymentTestMode
    ? "https://test.paycom.uz/"
    : "https://checkout.paycom.uz/";
  return order.paymentUrl?.startsWith(host) ? order.paymentUrl : "";
}
