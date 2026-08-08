import { Link } from "@tanstack/react-router";
import { Heart, Instagram, Phone, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";

import logoAsset from "@/assets/biba-logo.png.asset.json";
import { FloatingWhatsapp } from "@/components/FloatingWhatsapp";
import { SaleBanner } from "@/components/SaleBanner";
import { useCart } from "@/lib/cart";
import {
  SHOP_INSTAGRAM_HREF,
  SHOP_NAME,
  SHOP_PHONE,
  SHOP_PHONE_HREF,
  SHOP_SLOGAN,
} from "@/lib/shop";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { count } = useCart();

  return (
    <div className="flex min-h-screen flex-col">
      <SaleBanner />
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="group flex items-center gap-3">
            <img
              src={logoAsset.url}
              alt="Biba Crochet logo"
              width={44}
              height={44}
              className="size-11 rounded-full object-cover shadow-[var(--shadow-soft)] transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105"
            />
            <span className="leading-tight">
              <span className="block font-display text-lg font-semibold tracking-tight">
                {SHOP_NAME}
              </span>
              <span className="block text-xs text-muted-foreground">{SHOP_SLOGAN}</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1 text-sm">
            <Link
              to="/"
              className="rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
              activeOptions={{ exact: true }}
            >
              Shop
            </Link>
            <Link
              to="/sale"
              className="rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              Sale
            </Link>
            <Link
              to="/track"
              className="hidden rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:block"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              Track
            </Link>
            <Link
              to="/profile"
              className="hidden rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:block"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              Account
            </Link>
            <Link
              to="/admin"
              className="hidden rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:block"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              Admin
            </Link>
            <Link
              to="/cart"
              className="relative ml-1 flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ShoppingBag className="size-4" aria-hidden />
              <span>Cart</span>
              {count > 0 && (
                <span className="rounded-full bg-primary-foreground/20 px-2 text-xs">{count}</span>
              )}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-20 border-t border-border/70 bg-secondary/50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-base text-foreground">{SHOP_NAME}</p>
          <p className="flex items-center gap-2 whitespace-pre-line">
            <Heart className="size-4 shrink-0 text-primary" aria-hidden />
            {SHOP_SLOGAN}{"\n"}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={SHOP_PHONE_HREF}
              className="flex items-center gap-2 transition-colors hover:text-foreground"
            >
              <Phone className="size-4 text-primary" aria-hidden />
              <span className="text-sm">{SHOP_PHONE}</span>
            </a>
            <a
              href={SHOP_INSTAGRAM_HREF}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 transition-colors hover:text-foreground"
            >
              <Instagram className="size-4 text-primary" aria-hidden />
              <span className="text-sm">@biba_crochet.pk</span>
            </a>
          </div>
        </div>
      </footer>

      <FloatingWhatsapp />
    </div>
  );
}
