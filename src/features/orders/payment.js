export function paymentState(order) {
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

export function paymeUrl(order) {
  if (order.payment !== "payme" || order.paymentStatus !== "pending") return "";
  const host = order.paymentTestMode
    ? "https://test.paycom.uz/"
    : "https://checkout.paycom.uz/";
  return order.paymentUrl?.startsWith(host) ? order.paymentUrl : "";
}
