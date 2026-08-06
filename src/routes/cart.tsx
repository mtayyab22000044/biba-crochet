import { Link, createFileRoute } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { formatPrice, productImage } from "@/lib/shop";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — Biba Crochet" },
      {
        name: "description",
        content: "Review the handmade crochet pieces in your Biba Crochet cart before checkout.",
      },
      { property: "og:title", content: "Your Cart — Biba Crochet" },
      {
        property: "og:description",
        content: "Review your handmade crochet order before checkout.",
      },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, total, removeItem, setQuantity } = useCart();

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-4xl px-5 py-12">
        <h1 className="text-3xl sm:text-4xl">Your cart</h1>
        <div className="stitch-divider mt-5" aria-hidden />

        {lines.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">Your cart is empty for now.</p>
            <Button asChild className="mt-6">
              <Link to="/">Browse the shop</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="mt-8 space-y-4">
              {lines.map((line) => (
                <li
                  key={line.id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-[var(--shadow-soft)]"
                >
                  <img
                    src={productImage(line.image_url)}
                    alt={line.name}
                    loading="lazy"
                    width={120}
                    height={120}
                    className="size-20 rounded-xl object-cover"
                  />
                  <div className="min-w-40 flex-1">
                    <p className="font-display text-lg">{line.name}</p>
                    <p className="text-sm text-muted-foreground">{formatPrice(line.price)} each</p>
                  </div>

                  <div className="flex items-center gap-1 rounded-full border border-border p-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 rounded-full"
                      aria-label={`Decrease ${line.name}`}
                      onClick={() => setQuantity(line.id, line.quantity - 1)}
                    >
                      <Minus className="size-4" aria-hidden />
                    </Button>
                    <span className="w-8 text-center text-sm">{line.quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 rounded-full"
                      aria-label={`Increase ${line.name}`}
                      onClick={() => setQuantity(line.id, line.quantity + 1)}
                    >
                      <Plus className="size-4" aria-hidden />
                    </Button>
                  </div>

                  <p className="w-24 text-right font-display text-lg">
                    {formatPrice(line.price * line.quantity)}
                  </p>

                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${line.name} from cart`}
                    onClick={() => removeItem(line.id)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-secondary/60 p-6">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="font-display text-2xl">{formatPrice(total)}</p>
              </div>
              <Button asChild size="lg">
                <Link to="/checkout">Proceed to checkout</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </SiteLayout>
  );
}
