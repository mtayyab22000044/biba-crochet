import type { CartLine, PaymentMethod } from "./shop";

export { buildWhatsappUrl, formatPrice, productImage } from "./shop";

export const LAST_ORDER_KEY = "biba-crochet-last-order";

export type StoredOrder = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  shippingAddress?: string;
  lines: CartLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  status?: string;
};

export function readLastOrder(): StoredOrder | null {
  try {
    const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredOrder;
  } catch {
    return null;
  }
}
