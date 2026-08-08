import { Link, createFileRoute } from "@tanstack/react-router";
import { Heart, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { buildWhatsappUrl, formatPrice, readLastOrder, type StoredOrder } from "@/lib/checkout";

export const Route = createFileRoute("/order-confirmation")({
  head: () => ({
    meta: [
      { title: "Order Confirmed — Biba Crochet" },
      {
        name: "description",
        content: "Thank you for your Biba Crochet order. We'll be in touch to confirm delivery.",
      },
      { property: "og:title", content: "Order Confirmed — Biba Crochet" },
      { property: "og:description", content: "Thank you for your order! We made with love." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const [order, setOrder] = useState<StoredOrder | null>(null);

  useEffect(() => {
    setOrder(readLastOrder());
  }, []);

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-2xl animate-fade-in px-5 py-16 text-center">
        <span className="mx-auto flex size-16 animate-soft-pulse items-center justify-center rounded-full bg-primary/12 text-primary">
          <Heart className="size-8" aria-hidden />
        </span>
        <h1 className="mt-6 text-3xl sm:text-4xl">Thank you for your order! ❤️</h1>
        <p className="mt-3 text-muted-foreground">
          We've received your order and will call you shortly to confirm delivery.
        </p>

        {order && (
          <div className="mt-10 rounded-2xl border border-border/70 bg-card p-6 text-left shadow-[var(--shadow-soft)]">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Order reference</p>
            <p className="font-display text-lg">{order.id.slice(0, 8).toUpperCase()}</p>


            <ul className="mt-5 space-y-2 text-sm">
              {order.lines.map((line) => (
                <li key={line.id} className="flex justify-between gap-3">
                  <span className="text-muted-foreground">
                    {line.name} × {line.quantity}
                  </span>
                  <span>{formatPrice(line.price * line.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-display text-xl">{formatPrice(order.total)}</span>
            </div>

            <div className="mt-4 space-y-1 text-sm text-muted-foreground">
              <p>{order.name}</p>
              <p>{order.phone}</p>
              {order.email && <p>{order.email}</p>}
              <p>{order.address}</p>
              {order.paymentMethod && (
                <p className="capitalize">
                  Payment: {order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentMethod}
                  {order.transactionId ? ` · ${order.transactionId}` : ""}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order && (
            <Button asChild variant="outline" size="lg" className="transition-transform duration-300 hover:scale-[1.03]">
              <a
                href={buildWhatsappUrl({
                  name: order.name,
                  phone: order.phone,
                  address: order.address,
                  lines: order.lines,
                  subtotal: order.subtotal,
                  shipping: order.shipping,
                  total: order.total,
                  paymentMethod: order.paymentMethod,
                  orderId: order.id,
                })}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" aria-hidden />
                Send order on WhatsApp
              </a>
            </Button>
          )}

          <Button asChild size="lg">
            <Link to="/">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </SiteLayout>
  );
}
