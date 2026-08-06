import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice, productImage, type Product } from "@/lib/shop";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel — Biba Crochet" },
      {
        name: "description",
        content: "Manage Biba Crochet products and review customer orders in one place.",
      },
      { property: "og:title", content: "Admin Panel — Biba Crochet" },
      { property: "og:description", content: "Manage products and orders for Biba Crochet." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type OrderRow = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  product_list: { name: string; quantity: number; price: number }[];
  total_price: number;
  order_date: string;
};

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  price: z.coerce.number().min(0, "Price must be 0 or more").max(10000000),
  stock: z.coerce.number().int().min(0, "Stock must be 0 or more").max(100000),
  image_url: z.string().trim().max(500),
  description: z.string().trim().max(1000),
});

const emptyForm = { id: "", name: "", price: "", stock: "", image_url: "", description: "" };

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const roleQuery = useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) return false;
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      return Boolean(data);
    },
  });

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    enabled: roleQuery.data === true,
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, image_url, description, stock")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Product[];
    },
  });

  const ordersQuery = useQuery({
    queryKey: ["admin-orders"],
    enabled: roleQuery.data === true,
    queryFn: async (): Promise<OrderRow[]> => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, customer_name, phone, address, product_list, total_price, order_date")
        .order("order_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as OrderRow[];
    },
  });

  const saveProduct = useMutation({
    mutationFn: async () => {
      const parsed = productSchema.safeParse(form);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid product");
      const payload = {
        name: parsed.data.name,
        price: parsed.data.price,
        stock: parsed.data.stock,
        image_url: parsed.data.image_url || null,
        description: parsed.data.description || null,
      };
      if (form.id) {
        const { error } = await supabase.from("products").update(payload).eq("id", form.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: async () => {
      toast.success(form.id ? "Product updated" : "Product added");
      setDialogOpen(false);
      setForm(emptyForm);
      await queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Product deleted");
      await queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const claimAdmin = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("claim_admin");
      if (error) throw error;
      if (!data) throw new Error("An admin already exists for this shop.");
    },
    onSuccess: async () => {
      toast.success("You are now the shop admin");
      await queryClient.invalidateQueries({ queryKey: ["is-admin"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (roleQuery.isLoading) {
    return (
      <SiteLayout>
        <p className="px-5 py-24 text-center text-muted-foreground">Checking your access…</p>
      </SiteLayout>
    );
  }

  if (!roleQuery.data) {
    return (
      <SiteLayout>
        <div className="mx-auto w-full max-w-md px-5 py-20 text-center">
          <h1 className="text-2xl">Admin access needed</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            This account isn't an admin yet. If you are the shop owner and no admin exists yet, claim
            it now.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button onClick={() => claimAdmin.mutate()} disabled={claimAdmin.isPending}>
              Claim admin access
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await supabase.auth.signOut();
                navigate({ to: "/auth" });
              }}
            >
              Sign out
            </Button>
          </div>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-6xl px-5 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl">Admin panel</h1>
            <p className="mt-1 text-sm text-muted-foreground">Manage products and orders.</p>
          </div>
          <Button
            variant="outline"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/" });
            }}
          >
            Sign out
          </Button>
        </div>

        <Tabs defaultValue="products" className="mt-8">
          <TabsList>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-6">
            <Button
              onClick={() => {
                setForm(emptyForm);
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden />
              Add product
            </Button>

            <div className="mt-6 space-y-3">
              {productsQuery.data?.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-border/70 bg-card p-4"
                >
                  <img
                    src={productImage(product.image_url)}
                    alt={product.name}
                    loading="lazy"
                    width={80}
                    height={80}
                    className="size-16 rounded-xl object-cover"
                  />
                  <div className="min-w-40 flex-1">
                    <p className="font-display text-lg">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(Number(product.price))} · {product.stock} in stock
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setForm({
                        id: product.id,
                        name: product.name,
                        price: String(product.price),
                        stock: String(product.stock),
                        image_url: product.image_url ?? "",
                        description: product.description ?? "",
                      });
                      setDialogOpen(true);
                    }}
                  >
                    <Pencil className="size-4" aria-hidden />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteProduct.mutate(product.id)}
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              ))}
              {productsQuery.data?.length === 0 && (
                <p className="text-muted-foreground">No products yet.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="orders" className="mt-6 space-y-3">
            {ordersQuery.data?.map((order) => (
              <div key={order.id} className="rounded-2xl border border-border/70 bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg">{order.customer_name}</p>
                    <p className="text-sm text-muted-foreground">{order.phone}</p>
                    <p className="text-sm text-muted-foreground">{order.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg">{formatPrice(Number(order.total_price))}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.order_date).toLocaleString()}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
                  {(order.product_list ?? []).map((item, index) => (
                    <li key={`${order.id}-${index}`}>
                      {item.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {ordersQuery.data?.length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit product" : "Add product"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="p-name">Name</Label>
              <Input
                id="p-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="p-price">Price (Rs)</Label>
                <Input
                  id="p-price"
                  inputMode="decimal"
                  value={form.price}
                  onChange={(event) => setForm({ ...form, price: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-stock">Stock</Label>
                <Input
                  id="p-stock"
                  inputMode="numeric"
                  value={form.stock}
                  onChange={(event) => setForm({ ...form, stock: event.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-image">Image URL</Label>
              <Input
                id="p-image"
                value={form.image_url}
                placeholder="/images/tote-bag.jpg"
                onChange={(event) => setForm({ ...form, image_url: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-desc">Description</Label>
              <Textarea
                id="p-desc"
                rows={3}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => saveProduct.mutate()} disabled={saveProduct.isPending}>
              Save product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
