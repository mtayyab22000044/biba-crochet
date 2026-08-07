import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import {
  compareAtPrice,
  discountLabel,
  effectivePrice,
  formatPrice,
  isOnSale,
  productImage,
  type Product,
} from "@/lib/shop";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const price = effectivePrice(product);
  const compare = compareAtPrice(product);
  const badge = isOnSale(product) ? discountLabel(product) : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <Link
        to="/product/$productId"
        params={{ productId: product.id }}
        className="relative block overflow-hidden"
      >
        <img
          src={productImage(product.image_url)}
          alt={product.name}
          loading="lazy"
          width={900}
          height={900}
          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-2">
          {badge && (
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-[var(--shadow-soft)]">
              {badge}
            </span>
          )}
          {product.bestseller && (
            <span className="flex items-center gap-1 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground">
              <Star className="size-3 fill-primary text-primary" aria-hidden />
              Bestseller
            </span>
          )}
          {product.featured && !product.bestseller && (
            <span className="flex items-center gap-1 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground">
              <Heart className="size-3 fill-primary text-primary" aria-hidden />
              Loved
            </span>
          )}
        </div>
        {product.stock <= 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-foreground/75 py-1.5 text-center text-xs font-medium text-background">
            Sold out
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            {product.category}
          </p>
          <h3 className="mt-1 text-lg">
            <Link to="/product/$productId" params={{ productId: product.id }}>
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3">
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg">{formatPrice(price)}</span>
            {compare && compare > price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(compare)}
              </span>
            )}
          </span>
          <Button
            size="sm"
            disabled={product.stock <= 0}
            className="transition-transform active:scale-95"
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
  );
}
