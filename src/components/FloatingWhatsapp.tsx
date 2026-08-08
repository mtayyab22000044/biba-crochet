import { MessageCircle } from "lucide-react";

import { useShopSettings } from "@/lib/settings";
import { SHOP_NAME, WHATSAPP_NUMBER } from "@/lib/shop";

export function FloatingWhatsapp() {
  const { data: settings } = useShopSettings();
  const number = (settings?.whatsapp_number || WHATSAPP_NUMBER).replace(/[^0-9]/g, "");
  const href = `https://wa.me/${number}?text=${encodeURIComponent(
    `Hi ${SHOP_NAME}! I'd like to ask about a handmade crochet piece.`,
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-4 z-50 flex size-13 animate-float items-center justify-center rounded-full bg-[oklch(0.62_0.16_150)] text-white shadow-[var(--shadow-lift)] transition-transform duration-300 hover:scale-110 active:scale-95 sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="size-6" aria-hidden />
    </a>
  );
}
