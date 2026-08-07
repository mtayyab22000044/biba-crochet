import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Heart, Scissors, Sparkles, Truck } from "lucide-react";
import { toast } from "sonner";

import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { formatPrice, productImage, SHOP_SLOGAN, type Product } from "@/lib/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Biba Crochet — Handmade Crochet Bags, Cardigans & Toys" },
      {
        name: "description",
        content:
          "Shop handmade crochet pieces from Biba Crochet: tote bags, cardigans, baby booties, amigurumi toys and home accents. We made with love.",
      },
      { property: "og:title", content: "Biba Crochet — We made with love" },
      {
        property: "og:description",
        content: "Handmade crochet bags, cardigans, baby gifts and home pieces, made stitch by stitch.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { addItem } = useCart();
  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, image_url, description, stock")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Product[];
    },
  });

  return (
    <SiteLayout>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pt-10 pb-14 lg:grid-cols-2 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-accent-foreground">
            <Sparkles className="size-3.5" aria-hidden />
            Handmade in small batches
          </span>
          <h1 className="mt-5 text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
            Crochet pieces made slowly, stitch by stitch.
          </h1>
          <p className="mt-5 max-w-md whitespace-pre-line text-base text-muted-foreground">
            Bags, cardigans, baby gifts and cosy home things — crocheted by hand in warm, natural
            yarns.{"\u00a0"}\n{SHOP_SLOGAN}.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href="#shop">Browse the shop</a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/cart">View cart</Link>
            </Button>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-4 text-sm">
            {[
              { icon: Scissors, label: "Hand crocheted" },
              { icon: Heart, label: "Natural yarns" },
              { icon: Truck, label: "Ships nationwide" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-muted-foreground">
                <item.icon className="size-4 text-primary" aria-hidden />
                <dt>{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-accent/60" aria-hidden />
          <img
            src="/images/hero.jpg"
            alt="Handmade terracotta crochet tote bag with balls of yarn and a wooden crochet hook"
            width={1600}
            height={1104}
            className="h-full w-full rounded-[2rem] object-cover shadow-[var(--shadow-lift)]"
          />
        </div>
      </section>

      <section id="shop" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl">Our pieces</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every item is made to order or in tiny batches.
            </p>
          </div>
        </div>
        <div className="stitch-divider mt-5" aria-hidden />

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-square w-full rounded-2xl" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}

          {products?.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-lift)]"
            >
              <Link
                to="/product/$productId"
                params={{ productId: product.id }}
                className="block overflow-hidden"
              >
                <img
                  src={productImage(product.image_url)}
                  alt={product.name}
                  loading="lazy"
                  width={900}
                  height={900}
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div>
                  <h3 className="text-lg">
                    <Link to="/product/$productId" params={{ productId: product.id }}>
                      {product.name}
                    </Link>
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {product.description}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3">
                  <span className="font-display text-lg">{formatPrice(Number(product.price))}</span>
                  <Button
                    size="sm"
                    disabled={product.stock <= 0}
                    onClick={() => {
                      addItem(product);
                      toast.success(`${product.name} added to cart`);
                    }}
                  >
                    {product.stock <= 0 ? "Sold out" : "Add to cart"}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {!isLoading && (products?.length ?? 0) === 0 && (
          <p className="py-16 text-center text-muted-foreground">
            No products yet — add some from the admin panel.
          </p>
        )}
      </section>
    </SiteLayout>
  );
}
