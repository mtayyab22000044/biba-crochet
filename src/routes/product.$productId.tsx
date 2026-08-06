import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { formatPrice, productImage, type Product } from "@/lib/shop";

export const Route = createFileRoute("/product/$productId")({
  head: () => ({
    meta: [
      { title: "Product Details — Biba Crochet" },
      {
        name: "description",
        content:
          "See details, price and availability for this handmade crochet piece from Biba Crochet.",
      },
      { property: "og:title", content: "Product Details — Biba Crochet" },
      {
        property: "og:description",
        content: "A handmade crochet piece from Biba Crochet. We made with love.",
      },
    ],
  }),
  component: ProductDetailsPage,
});

function ProductDetailsPage() {
  const { productId } = Route.useParams();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", productId],
    queryFn: async (): Promise<Product | null> => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, image_url, description, stock")
        .eq("id", productId)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as Product | null;
    },
  });

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-6xl px-5 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to shop
        </Link>

        {isLoading && (
          <div className="mt-8 grid gap-10 lg:grid-cols-2">
            <Skeleton className="aspect-square w-full rounded-[2rem]" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        )}

        {!isLoading && !product && (
          <p className="py-20 text-center text-muted-foreground">This product is no longer available.</p>
        )}

        {product && (
          <div className="mt-8 grid gap-10 lg:grid-cols-2">
            <img
              src={productImage(product.image_url)}
              alt={product.name}
              width={900}
              height={900}
              className="aspect-square w-full rounded-[2rem] object-cover shadow-[var(--shadow-lift)]"
            />

            <div>
              <h1 className="text-3xl sm:text-4xl">{product.name}</h1>
              <p className="mt-3 font-display text-2xl text-primary">
                {formatPrice(Number(product.price))}
              </p>
              <p className="mt-5 text-muted-foreground">{product.description}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                {product.stock > 0 ? `${product.stock} in stock` : "Currently sold out"}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1 rounded-full border border-border p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 rounded-full"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  >
                    <Minus className="size-4" aria-hidden />
                  </Button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 rounded-full"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((value) => value + 1)}
                  >
                    <Plus className="size-4" aria-hidden />
                  </Button>
                </div>

                <Button
                  size="lg"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    addItem(product, quantity);
                    toast.success(`${product.name} added to cart`);
                  }}
                >
                  Add to cart
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/cart">Go to cart</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
