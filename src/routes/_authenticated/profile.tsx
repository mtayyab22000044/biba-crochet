import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Heart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import {
  EMPTY_ADDRESS,
  PRODUCT_COLUMNS,
  formatAddress,
  formatPrice,
  productImage,
  type AddressFields,
  type Product,
} from "@/lib/shop";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "My Account — Biba Crochet" },
      {
        name: "description",
        content: "Manage your Biba Crochet details, saved addresses, wishlist and order history.",
      },
      { property: "og:title", content: "My Account — Biba Crochet" },
      { property: "og:description", content: "Your Biba Crochet account and order history." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Enter a valid email").max(255).or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[0-9+\-\s()]*$/, "Phone can only contain numbers and + - ( )"),
});

type OrderRow = {
  id: string;
  order_status: string;
  order_date: string;
  total_price: number;
  payment_method: string;
  product_list: { name: string; quantity: number }[];
};

function ProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "" });
  const [address, setAddress] = useState<AddressFields>(EMPTY_ADDRESS);

  const userQuery = useQuery({
    queryKey: ["current-user"],
    queryFn: async () => (await supabase.auth.getUser()).data.user,
  });

  const profileQuery = useQuery({
    queryKey: ["profile"],
    enabled: Boolean(userQuery.data?.id),
    queryFn: async () => {
      const userId = userQuery.data!.id;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, present_address")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!profileQuery.data) return;
    setForm({
      full_name: profileQuery.data.full_name ?? "",
      email: profileQuery.data.email ?? userQuery.data?.email ?? "",
      phone: profileQuery.data.phone ?? "",
    });
    setAddress({
      ...EMPTY_ADDRESS,
      ...((profileQuery.data.present_address as Partial<AddressFields>) ?? {}),
    });
  }, [profileQuery.data, userQuery.data?.email]);

  const ordersQuery = useQuery({
    queryKey: ["my-orders"],
    enabled: Boolean(userQuery.data?.id),
    queryFn: async (): Promise<OrderRow[]> => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, order_status, order_date, total_price, payment_method, product_list")
        .order("order_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as OrderRow[];
    },
  });

  const wishlistQuery = useQuery({
    queryKey: ["wishlist"],
    enabled: Boolean(userQuery.data?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wishlist_items")
        .select(`id, product_id, products (${PRODUCT_COLUMNS})`);
      if (error) throw error;
      return (data ?? []) as unknown as { id: string; products: Product | null }[];
    },
  });

  const saveProfile = useMutation({
    mutationFn: async () => {
      const parsed = profileSchema.safeParse(form);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid details");
      const userId = userQuery.data?.id;
      if (!userId) throw new Error("Please sign in again");
      const { error } = await supabase.from("profiles").upsert({
        id: userId,
        full_name: parsed.data.full_name,
        email: parsed.data.email || null,
        phone: parsed.data.phone || null,
        present_address: address,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Your details are saved");
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const removeWish = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("wishlist_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-4xl px-5 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl">My account</h1>
            <p className="mt-2 text-sm text-muted-foreground">{userQuery.data?.email}</p>
          </div>
          <Button
            variant="outline"
            onClick={async () => {
              await supabase.auth.signOut();
              queryClient.clear();
              navigate({ to: "/" });
            }}
          >
            Sign out
          </Button>
        </div>
        <div className="stitch-divider mt-5" aria-hidden />

        <Tabs defaultValue="details" className="mt-8">
          <TabsList>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-6">
            <form
              className="grid gap-5 rounded-2xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)] sm:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                saveProfile.mutate();
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <Input
                  id="full_name"
                  value={form.full_name}
                  maxLength={100}
                  onChange={(event) => setForm({ ...form, full_name: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone</Label>
                <Input
                  id="profile-phone"
                  value={form.phone}
                  maxLength={20}
                  inputMode="tel"
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="profile-email">Email</Label>
                <Input
                  id="profile-email"
                  value={form.email}
                  maxLength={255}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="street">Street address</Label>
                <Input
                  id="street"
                  value={address.street}
                  maxLength={200}
                  onChange={(event) => setAddress({ ...address, street: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={address.city}
                  maxLength={80}
                  onChange={(event) => setAddress({ ...address, city: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province</Label>
                <Input
                  id="province"
                  value={address.province}
                  maxLength={80}
                  onChange={(event) => setAddress({ ...address, province: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postal">Postal code</Label>
                <Input
                  id="postal"
                  value={address.postal_code}
                  maxLength={20}
                  onChange={(event) => setAddress({ ...address, postal_code: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={address.country}
                  maxLength={80}
                  onChange={(event) => setAddress({ ...address, country: event.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={saveProfile.isPending}>
                  {saveProfile.isPending ? "Saving…" : "Save details"}
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="orders" className="mt-6 space-y-4">
            {(ordersQuery.data?.length ?? 0) === 0 && (
              <p className="py-10 text-center text-muted-foreground">
                No orders yet — your future orders will appear here.
              </p>
            )}
            {ordersQuery.data?.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg">{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.order_date).toLocaleDateString("en-PK")} ·{" "}
                      {order.payment_method.toUpperCase()}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary/12 px-3 py-1 text-xs text-primary">
                    {order.order_status}
                  </span>
                </div>
                <ul className="mt-3 text-sm text-muted-foreground">
                  {(order.product_list ?? []).map((line, index) => (
                    <li key={index}>
                      {line.name} × {line.quantity}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 font-display">{formatPrice(Number(order.total_price))}</p>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="wishlist" className="mt-6">
            {(wishlistQuery.data?.length ?? 0) === 0 && (
              <p className="py-10 text-center text-muted-foreground">
                Your wishlist is empty. Tap the heart on any product to save it.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {wishlistQuery.data?.map((item) =>
                item.products ? (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4"
                  >
                    <img
                      src={productImage(item.products.image_url)}
                      alt={item.products.name}
                      className="size-16 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <Link
                        to="/product/$productId"
                        params={{ productId: item.products.id }}
                        className="text-sm font-medium hover:text-primary"
                      >
                        {item.products.name}
                      </Link>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Heart className="size-3 fill-primary text-primary" aria-hidden />
                        Saved
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Remove from wishlist"
                      onClick={() => removeWish.mutate(item.id)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                ) : null,
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </SiteLayout>
  );
}
