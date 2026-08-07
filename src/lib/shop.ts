export const SHOP_NAME = "Biba Crochet";
export const SHOP_SLOGAN = "We made with love ❤️";
export const WHATSAPP_NUMBER = "923328711125";
export const SHOP_PHONE = "+92 332998643";
export const SHOP_PHONE_HREF = "tel:+92332998643";
export const SHOP_INSTAGRAM = "biba_crochet.pk";
export const SHOP_INSTAGRAM_HREF = "https://instagram.com/biba_crochet.pk";

export const PRODUCT_COLUMNS =
  "id, name, price, image_url, description, stock, category, original_price, sale_price, discount_percentage, sale_active, featured, bestseller, created_at";

export const PRODUCT_CATEGORIES = [
  "general",
  "bags",
  "cardigans",
  "baby",
  "toys",
  "home",
  "accessories",
] as const;

export type Product = {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  description: string | null;
  stock: number;
  category: string;
  original_price: number | null;
  sale_price: number | null;
  discount_percentage: number;
  sale_active: boolean;
  featured: boolean;
  bestseller: boolean;
  created_at?: string;
};

export type CartLine = {
  id: string;
  name: string;
  price: number;
  original_price?: number | null;
  image_url: string | null;
  quantity: number;
};

export type PaymentMethod = "cod" | "jazzcash" | "easypaisa";

export const PAYMENT_METHODS: { value: PaymentMethod; label: string; hint: string }[] = [
  { value: "cod", label: "Cash on delivery", hint: "Pay the courier when your parcel arrives." },
  { value: "jazzcash", label: "JazzCash", hint: "Send the amount, then share your transaction ID." },
  { value: "easypaisa", label: "Easypaisa", hint: "Send the amount, then share your transaction ID." },
];

export const ORDER_STATUSES = [
  "Order Received",
  "In Progress",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type ShopSettings = {
  whatsapp_number: string;
  jazzcash_account_name: string;
  jazzcash_account_number: string;
  easypaisa_account_name: string;
  easypaisa_account_number: string;
  shipping_fee: number;
  sale_start_date: string;
  sale_end_date: string;
  max_discount: number;
  sale_enabled: boolean;
};

export type AddressFields = {
  street: string;
  city: string;
  province: string;
  postal_code: string;
  country: string;
};

export const EMPTY_ADDRESS: AddressFields = {
  street: "",
  city: "",
  province: "",
  postal_code: "",
  country: "Pakistan",
};

export function formatAddress(address: Partial<AddressFields> | null | undefined): string {
  if (!address) return "";
  return [address.street, address.city, address.province, address.postal_code, address.country]
    .map((part) => (part ?? "").trim())
    .filter(Boolean)
    .join(", ");
}

export function formatPrice(value: number): string {
  return `Rs ${Math.round(value).toLocaleString("en-PK")}`;
}

export function productImage(url: string | null | undefined): string {
  return url && url.trim().length > 0 ? url : "/images/hero.jpg";
}

export function isOnSale(product: Product): boolean {
  return Boolean(product.sale_active && product.sale_price && product.sale_price > 0);
}

/** Price the customer actually pays. */
export function effectivePrice(product: Product): number {
  return isOnSale(product) ? Number(product.sale_price) : Number(product.price);
}

/** Struck-through price, when there is one. */
export function compareAtPrice(product: Product): number | null {
  if (isOnSale(product)) return Number(product.original_price ?? product.price);
  return product.original_price && Number(product.original_price) > Number(product.price)
    ? Number(product.original_price)
    : null;
}

export function discountLabel(product: Product): string | null {
  const compare = compareAtPrice(product);
  const price = effectivePrice(product);
  if (!compare || compare <= price) {
    return product.discount_percentage > 0 ? `${product.discount_percentage}% OFF` : null;
  }
  const percent = Math.round(((compare - price) / compare) * 100);
  return percent > 0 ? `${percent}% OFF` : null;
}

export function isSaleLive(settings: ShopSettings | null | undefined): boolean {
  if (!settings?.sale_enabled) return false;
  const now = Date.now();
  return (
    now >= new Date(settings.sale_start_date).getTime() &&
    now <= new Date(settings.sale_end_date).getTime()
  );
}

export function buildWhatsappUrl(input: {
  name: string;
  phone?: string;
  address: string;
  lines: CartLine[];
  total: number;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  paymentMethod?: PaymentMethod;
  orderId?: string;
  whatsappNumber?: string;
}): string {
  const products = input.lines
    .map(
      (line) =>
        `• ${line.name} × ${line.quantity} — ${formatPrice(line.price * line.quantity)}`,
    )
    .join("\n");
  const payment = PAYMENT_METHODS.find((method) => method.value === input.paymentMethod);
  const rows = [
    `*Order from ${SHOP_NAME}* — ${SHOP_SLOGAN}`,
    "",
    input.orderId ? `Order ref: ${input.orderId.slice(0, 8).toUpperCase()}` : null,
    `Name: ${input.name}`,
    input.phone ? `Phone: ${input.phone}` : null,
    `Address: ${input.address}`,
    "",
    "Items:",
    products,
    "",
    input.subtotal !== undefined ? `Subtotal: ${formatPrice(input.subtotal)}` : null,
    input.discount ? `Discount: -${formatPrice(input.discount)}` : null,
    input.shipping !== undefined
      ? `Delivery: ${input.shipping > 0 ? formatPrice(input.shipping) : "Free"}`
      : null,
    `*Total: ${formatPrice(input.total)}*`,
    payment ? `Payment: ${payment.label}` : null,
  ].filter((row): row is string => row !== null);
  const number = input.whatsappNumber?.replace(/[^0-9]/g, "") || WHATSAPP_NUMBER;
  return `https://wa.me/${number}?text=${encodeURIComponent(rows.join("\n"))}`;
}
