interface Option<T> {
  id: T;
  name: string;
}
export interface Quote {
  id: number | null;
  deliveryZoneId: number | null;
  delivery: number | "";
  payment: string;
  currency: string;
  total: number;
  shippingFee: number;
  subtotal: number;
  promoCode: string | null;
  discountAmount: number;
  deliveries: Option<number>[];
  payments: Option<string>[];
  items: {
    title: string;
    variantId: number;
    variantLabel: string;
    imageUrl?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
}
