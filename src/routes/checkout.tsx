import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { buildWhatsappUrl, formatPrice, LAST_ORDER_KEY } from "@/lib/checkout";
import { useShopSettings } from "@/lib/settings";
import { EMPTY_ADDRESS, formatAddress, PAYMENT_METHODS, type PaymentMethod } from "@/lib/shop";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Biba Crochet" },
      {
        name: "description",
        content:
          "Enter your details, present address and payment method to place your handmade crochet order with Biba Crochet.",
      },
      { property: "og:title", content: "Checkout — Biba Crochet" },
      { property: "og:description", content: "Place your handmade crochet order in a few seconds." },
    ],
  }),
  component: CheckoutPage,
});

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Phone can only contain numbers and + - ( )"),
  street: z.string().trim().min(5, "Please enter your house and street").max(200),
  city: z.string().trim().min(2, "Please enter your city").max(100),
  province: z.string().trim().min(2, "Please enter your province").max(100),
  postal_code: z.string().trim().max(20).optional().or(z.literal("")),
  country: z.string().trim().min(2).max(100),
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { lines, total: subtotal, clear } = useCart();
  const { data: settings } = useShopSettings();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    ...EMPTY_ADDRESS,
  });
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [transactionId, setTransactionId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setForm((prev) => (prev.email ? prev : { ...prev, email: data.user!.email! }));
    });
  }, []);

  const shipping = lines.length > 0 ? Number(settings?.shipping_fee ?? 250) : 0;
  const total = subtotal + shipping;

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
    if (payment !== "cod" && transactionId.trim().length < 4) {
      setErrors({ transactionId: "Please enter your payment transaction ID" });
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

    const address = {
      street: values.street,
      city: values.city,
      province: values.province,
      postal_code: values.postal_code ?? "",
      country: values.country,
    };
    const addressText = formatAddress(address);

    setSubmitting(true);
    const orderId = crypto.randomUUID();
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("orders").insert({
      id: orderId,
      customer_name: values.name,
      phone: values.phone,
      email: values.email,
      address: addressText,
      present_address: address,
      shipping_address: address,
      postal_code: address.postal_code,
      payment_method: payment,
      transaction_id: payment === "cod" ? null : transactionId.trim(),
      shipping_fee: shipping,
      user_id: userData.user?.id ?? null,
      product_list: lines.map((line) => ({
        id: line.id,
        name: line.name,
        price: line.price,
        quantity: line.quantity,
      })),
      total_price: total,
    });
    setSubmitting(false);

    if (error) {
      toast.error("We couldn't save your order. Please try again.");
      return;
    }

    const storedOrder = {
      id: orderId,
      name: values.name,
      phone: values.phone,
      email: values.email,
      address: addressText,
      lines,
      subtotal,
      discount: 0,
      shipping,
      total,
      paymentMethod: payment,
      transactionId: payment === "cod" ? undefined : transactionId.trim(),
      status: "Order Received",
    };
    window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(storedOrder));

    // Offer WhatsApp right away so the order also reaches us on WhatsApp.
    window.open(
      buildWhatsappUrl({
        name: values.name,
        phone: values.phone,
        address: addressText,
        lines,
        subtotal,
        shipping,
        total,
        paymentMethod: payment,
        orderId,
        ...(settings?.whatsapp_number ? { whatsappNumber: settings.whatsapp_number } : {}),
      }),
      "_blank",
      "noopener,noreferrer",
    );

    clear();
    toast.success("Order placed! We've opened WhatsApp with your order details.");
    navigate({ to: "/order-confirmation" });
  };

  const set = (key: string) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: event.target.value });

  const accountName =
    payment === "jazzcash" ? settings?.jazzcash_account_name : settings?.easypaisa_account_name;
  const accountNumber =
    payment === "jazzcash" ? settings?.jazzcash_account_number : settings?.easypaisa_account_number;

  return (
    <SiteLayout>
      <div className="mx-auto grid w-full max-w-5xl animate-fade-in gap-10 px-5 py-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h1 className="text-3xl sm:text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Place order → we generate your order ID → save it → show confirmation → send it on
            WhatsApp.
          </p>
          <div className="stitch-divider mt-5" aria-hidden />

          <form
            className="mt-8 space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              void placeOrder();
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={form.name} maxLength={100} onChange={set("name")} placeholder="Ayesha Khan" />
                {errors["name"] && <p className="text-sm text-destructive">{errors["name"]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  maxLength={20}
                  inputMode="tel"
                  onChange={set("phone")}
                  placeholder="0300 1234567"
                />
                {errors["phone"] && <p className="text-sm text-destructive">{errors["phone"]}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                maxLength={255}
                onChange={set("email")}
                placeholder="you@example.com"
              />
              {errors["email"] && <p className="text-sm text-destructive">{errors["email"]}</p>}
            </div>

            <fieldset className="space-y-4 rounded-2xl border border-border/70 bg-card/60 p-5">
              <legend className="px-1 font-display text-base">Present address</legend>
              <div className="space-y-2">
                <Label htmlFor="street">House & street</Label>
                <Input id="street" value={form.street} maxLength={200} onChange={set("street")} placeholder="House 12, Street 4, Gulberg" />
                {errors["street"] && <p className="text-sm text-destructive">{errors["street"]}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" value={form.city} maxLength={100} onChange={set("city")} placeholder="Lahore" />
                  {errors["city"] && <p className="text-sm text-destructive">{errors["city"]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="province">Province</Label>
                  <Input id="province" value={form.province} maxLength={100} onChange={set("province")} placeholder="Punjab" />
                  {errors["province"] && <p className="text-sm text-destructive">{errors["province"]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postal_code">Postal code</Label>
                  <Input id="postal_code" value={form.postal_code} maxLength={20} onChange={set("postal_code")} placeholder="54000" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" value={form.country} maxLength={100} onChange={set("country")} />
                  {errors["country"] && <p className="text-sm text-destructive">{errors["country"]}</p>}
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-3 rounded-2xl border border-border/70 bg-card/60 p-5">
              <legend className="px-1 font-display text-base">Payment method</legend>
              <div className="grid gap-3">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)] ${
                      payment === method.value
                        ? "border-primary bg-primary/8"
                        : "border-border/70 bg-background"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={payment === method.value}
                      onChange={() => setPayment(method.value)}
                      className="mt-1 size-4 accent-[var(--primary)]"
                    />
                    <span>
                      <span className="block text-sm font-medium">{method.label}</span>
                      <span className="block text-xs text-muted-foreground">{method.hint}</span>
                    </span>
                  </label>
                ))}
              </div>

              {payment !== "cod" && (
                <div className="animate-fade-in space-y-3 rounded-xl bg-secondary/60 p-4">
                  <p className="text-sm text-muted-foreground">
                    Send {formatPrice(total)} to{" "}
                    <span className="font-medium text-foreground">
                      {accountName || "Biba Crochet"}
                      {accountNumber ? ` — ${accountNumber}` : ""}
                    </span>
                    , then add your transaction ID below.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="transactionId">Transaction ID</Label>
                    <Input
                      id="transactionId"
                      value={transactionId}
                      maxLength={60}
                      onChange={(event) => setTransactionId(event.target.value)}
                      placeholder="e.g. 8891234567"
                    />
                    {errors["transactionId"] && (
                      <p className="text-sm text-destructive">{errors["transactionId"]}</p>
                    )}
                  </div>
                </div>
              )}
            </fieldset>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="transition-transform duration-300 hover:scale-[1.03] active:scale-95"
              >
                {submitting ? "Placing order…" : "Place order"}
              </Button>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" aria-hidden />
                Your order is saved and also sent to us on WhatsApp.
              </p>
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
          <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span>{shipping > 0 ? formatPrice(shipping) : "Free"}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-muted-foreground">Total</span>
              <span className="font-display text-xl">{formatPrice(total)}</span>
            </div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <MessageCircle className="size-4 text-primary" aria-hidden />
            We'll confirm your order on WhatsApp or by phone.
          </p>
        </aside>
      </div>
    </SiteLayout>
  );
}
