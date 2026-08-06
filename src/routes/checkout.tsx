import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { buildWhatsappUrl, formatPrice, LAST_ORDER_KEY } from "@/lib/checkout";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Biba Crochet" },
      {
        name: "description",
        content:
          "Enter your name, phone and address to place your handmade crochet order with Biba Crochet.",
      },
      { property: "og:title", content: "Checkout — Biba Crochet" },
      { property: "og:description", content: "Place your handmade crochet order in a few seconds." },
    ],
  }),
  component: CheckoutPage,
});

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Phone can only contain numbers and + - ( )"),
  address: z.string().trim().min(10, "Please enter your full delivery address").max(500),
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { lines, total, clear } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const result = checkoutSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return null;
    }
    setErrors({});
    return result.data;
  };

  const placeOrder = async () => {
    if (lines.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    const values = validate();
    if (!values) return;

    setSubmitting(true);
    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: values.name,
        phone: values.phone,
        address: values.address,
        product_list: lines.map((line) => ({
          id: line.id,
          name: line.name,
          price: line.price,
          quantity: line.quantity,
        })),
        total_price: total,
      })
      .select("id")
      .maybeSingle();
    setSubmitting(false);

    if (error) {
      toast.error("We couldn't save your order. Please try again.");
      return;
    }

    window.sessionStorage.setItem(
      LAST_ORDER_KEY,
      JSON.stringify({
        id: data?.id ?? "",
        name: values.name,
        phone: values.phone,
        address: values.address,
        lines,
        total,
      }),
    );
    clear();
    navigate({ to: "/order-confirmation" });
  };

  const orderViaWhatsapp = () => {
    if (lines.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    const values = validate();
    if (!values) return;
    window.open(
      buildWhatsappUrl({ name: values.name, address: values.address, lines, total }),
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <SiteLayout>
      <div className="mx-auto grid w-full max-w-5xl gap-10 px-5 py-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h1 className="text-3xl sm:text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cash on delivery. We'll call you to confirm your order.
          </p>
          <div className="stitch-divider mt-5" aria-hidden />

          <form
            className="mt-8 space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              void placeOrder();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={form.name}
                maxLength={100}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Ayesha Khan"
              />
              {errors["name"] && <p className="text-sm text-destructive">{errors["name"]}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                value={form.phone}
                maxLength={20}
                inputMode="tel"
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="0300 1234567"
              />
              {errors["phone"] && <p className="text-sm text-destructive">{errors["phone"]}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Delivery address</Label>
              <Textarea
                id="address"
                value={form.address}
                maxLength={500}
                rows={4}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                placeholder="House, street, area, city"
              />
              {errors["address"] && <p className="text-sm text-destructive">{errors["address"]}</p>}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? "Placing order…" : "Place order"}
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={orderViaWhatsapp}>
                <MessageCircle className="size-4" aria-hidden />
                Order via WhatsApp
              </Button>
            </div>
          </form>
        </div>

        <aside className="h-fit rounded-2xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-xl">Order summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {line.name} × {line.quantity}
                </span>
                <span>{formatPrice(line.price * line.quantity)}</span>
              </li>
            ))}
            {lines.length === 0 && <li className="text-muted-foreground">Your cart is empty.</li>}
          </ul>
          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-display text-xl">{formatPrice(total)}</span>
          </div>
        </aside>
      </div>
    </SiteLayout>
  );
}
