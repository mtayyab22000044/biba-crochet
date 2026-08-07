export const SHOP_NAME = "Biba Crochet";
export const SHOP_SLOGAN = "We made with love\n\n\n";
export const WHATSAPP_NUMBER = "923328711125";
export const SHOP_PHONE = "+92 332 998643";
export const SHOP_PHONE_HREF = "tel:+92332998643";
export const SHOP_INSTAGRAM = "biba_crochet.pk";
export const SHOP_INSTAGRAM_HREF = "https://instagram.com/biba_crochet.pk";

export type Product = {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  description: string | null;
  stock: number;
  created_at?: string;
};

export type CartLine = {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
};

export function formatPrice(value: number): string {
  return `Rs ${Math.round(value).toLocaleString("en-PK")}`;
}

export function productImage(url: string | null | undefined): string {
  return url && url.trim().length > 0 ? url : "/images/hero.jpg";
}

export function buildWhatsappUrl(input: {
  name: string;
  address: string;
  lines: CartLine[];
  total: number;
}): string {
  const products = input.lines
    .map((line) => `${line.name} x${line.quantity} (${formatPrice(line.price * line.quantity)})`)
    .join(", ");
  const message = [
    `Order from ${SHOP_NAME} - ${SHOP_SLOGAN}:`,
    `Name: ${input.name}`,
    `Product: ${products}`,
    `Address: ${input.address}`,
    `Total: ${formatPrice(input.total)}`,
  ].join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
