import type { OrderReceipt } from "./order.types";
export function paymentState(order: Pick<OrderReceipt, "paymentStatus">) {
  switch (order.paymentStatus) {
    case "pending":
      return "Pending payment · To‘lov kutilmoqda";
    case "paid":
      return "Paid · To‘langan";
    case "refunded":
      return "Refunded · Qaytarilgan";
    case "cancelled":
      return "Cancelled · Bekor qilingan";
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
