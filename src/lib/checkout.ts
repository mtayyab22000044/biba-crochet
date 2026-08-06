import type { CartLine } from "./shop";

export { buildWhatsappUrl, formatPrice, productImage } from "./shop";

export const LAST_ORDER_KEY = "biba-crochet-last-order";

export type StoredOrder = {
  id: string;
  name: string;
  phone: string;
  address: string;
  lines: CartLine[];
  total: number;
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
