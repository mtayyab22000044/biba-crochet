import { createFileRoute } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { ORDER_STATUSES, formatPrice } from "@/lib/shop";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track Your Order — Biba Crochet" },
      {
        name: "description",
        content:
          "Check the status of your Biba Crochet order using your order reference and phone number.",
      },
      { property: "og:title", content: "Track Your Order — Biba Crochet" },
      { property: "og:description", content: "See where your handmade crochet order has reached." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrackPage,
});

type TrackedOrder = {
  id: string;
  order_status: string;
  order_date: string;
  total_price: number;
  product_list: { name: string; quantity: number }[];
};

function TrackPage() {
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const track = async () => {
    const ref = reference.trim();
    if (ref.length < 8) {
      toast.error("Please paste your full order reference");
      return;
    }
    if (phone.trim().length < 7) {
      toast.error("Please enter the phone number used on the order");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.rpc("track_order", {
      _order_id: ref,
      _phone: phone.trim(),
    });
    setBusy(false);
    if (error) {
      toast.error("We couldn't look that up. Check your reference and phone number.");
      return;
    }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) {
      setOrder(null);
      toast.error("No order found with those details.");
      return;
    }
    setOrder(row as unknown as TrackedOrder);
  };

  const stepIndex = order ? ORDER_STATUSES.indexOf(order.order_status as never) : -1;

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-2xl px-5 py-14">
        <h1 className="text-3xl sm:text-4xl">Track your order</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Enter the order reference from your confirmation page along with the phone number you used.
        </p>
        <div className="stitch-divider mt-5" aria-hidden />

        <form
          className="mt-8 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            void track();
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="reference">Order reference</Label>
            <Input
              id="reference"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="e.g. 3f9a1c8e-…"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="track-phone">Phone number</Label>
            <Input
              id="track-phone"
              value={phone}
              inputMode="tel"
              maxLength={20}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0300 1234567"
            />
          </div>
          <Button type="submit" size="lg" disabled={busy}>
            <PackageSearch className="size-4" aria-hidden />
            {busy ? "Looking up…" : "Track order"}
          </Button>
        </form>

        {order && (
          <div className="animate-fade-in mt-10 rounded-2xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)]">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Status</p>
            <p className="font-display text-2xl text-primary">{order.order_status}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Placed {new Date(order.order_date).toLocaleDateString("en-PK")} ·{" "}
              {formatPrice(Number(order.total_price))}
            </p>

            <ol className="mt-6 space-y-3">
              {ORDER_STATUSES.filter((status) => status !== "Cancelled").map((status, index) => (
                <li key={status} className="flex items-center gap-3 text-sm">
                  <span
                    className={
                      index <= stepIndex
                        ? "size-3 rounded-full bg-primary"
                        : "size-3 rounded-full border border-border bg-background"
                    }
                    aria-hidden
                  />
                  <span
                    className={index <= stepIndex ? "text-foreground" : "text-muted-foreground"}
                  >
                    {status}
                  </span>
                </li>
              ))}
            </ol>

            <ul className="mt-6 space-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
              {(order.product_list ?? []).map((line, index) => (
                <li key={index}>
                  {line.name} × {line.quantity}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
