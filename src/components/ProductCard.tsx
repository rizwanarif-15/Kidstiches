import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pkr, type Product } from "@/data/products";

export type { Product };

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card card-soft transition-transform duration-300 hover:-translate-y-1">
      <div className="relative overflow-hidden bg-muted">
        <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={product.title}>
          <img
            src={product.image}
            alt={product.title}
            width={800}
            height={800}
            loading="lazy"
            className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-primary-foreground">
            {product.badge}
          </span>
        ) : null}
        <button
          type="button"
          aria-label="Add to wishlist"
          className="absolute right-3 top-3 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-muted-foreground transition-colors hover:text-primary"
        >
          <Heart className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          {product.category}
        </p>
        <h3 className="text-base font-bold leading-snug text-foreground">
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="transition-colors hover:text-primary"
          >
            {product.title}
          </Link>
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-lg font-extrabold text-foreground">{pkr(product.price)}</span>
          {product.compareAt ? (
            <span className="text-sm text-muted-foreground line-through">
              {pkr(product.compareAt)}
            </span>
          ) : null}
        </div>
        <Button asChild className="mt-3 w-full rounded-full font-extrabold">
          <Link to="/product/$slug" params={{ slug: product.slug }}>
            <ShoppingBag className="h-4 w-4" />
            View product
          </Link>
        </Button>
      </div>
    </article>
  );
}
