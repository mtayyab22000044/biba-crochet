import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { Countdown } from "@/components/Countdown";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useShopSettings } from "@/lib/settings";
import { PRODUCT_COLUMNS, isSaleLive, type Product } from "@/lib/shop";

export const Route = createFileRoute("/sale")({
  head: () => ({
    meta: [
      { title: "Independence Day Sale — Biba Crochet" },
      {
        name: "description",
        content:
          "Independence Day Sale at Biba Crochet: limited-time discounts on handmade crochet bags, cardigans, baby gifts and toys.",
      },
      { property: "og:title", content: "Independence Day Sale — Biba Crochet" },
      {
        property: "og:description",
        content: "Limited-time discounts on handmade crochet pieces. We made with love ❤️",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SalePage,
});

function SalePage() {
  const { data: settings } = useShopSettings();
  const live = isSaleLive(settings);

  const { data: products, isLoading } = useQuery({
    queryKey: ["sale-products"],
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("sale_active", true)
        .order("discount_percentage", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Product[];
    },
  });

  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-border/70 bg-secondary/50">
        <div className="mx-auto w-full max-w-6xl px-5 py-14 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/12 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="size-3.5 animate-soft-pulse" aria-hidden />
            14 August — Independence Day Sale 🇵🇰
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-4xl leading-[1.1] sm:text-5xl">
            Up to {settings?.max_discount ?? 45}% off handmade crochet
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            A short celebration sale on our hand-crocheted pieces — made slowly, priced kindly, only
            while stock lasts.
          </p>
          {settings && live && (
            <div className="mt-7 flex flex-col items-center gap-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Sale ends in</p>
              <Countdown endDate={settings.sale_end_date} tone="dark" />
            </div>
          )}
          {!live && (
            <p className="mt-6 text-sm text-muted-foreground">
              The sale isn't running right now — browse everything in the shop instead.
            </p>
          )}
          <Button asChild size="lg" className="mt-8">
            <Link to="/">Browse the full shop</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-12">
        <h2 className="text-2xl sm:text-3xl">Sale pieces</h2>
        <div className="stitch-divider mt-5" aria-hidden />

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-square w-full rounded-2xl" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          {products?.map((product, index) => (
            <Reveal key={product.id} delay={index * 60}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>

        {!isLoading && (products?.length ?? 0) === 0 && (
          <p className="py-16 text-center text-muted-foreground">
            No sale items right now — new discounts are added from the admin panel.
          </p>
        )}
      </section>
    </SiteLayout>
  );
}
