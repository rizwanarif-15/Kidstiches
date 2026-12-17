import { useState, useRef, useCallback } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pkr, type Product } from "@/data/products";

export type { Product };

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const galleryImages: string[] =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];

  const hasMultiple = galleryImages.length > 1;
  const [activeIdx, setActiveIdx] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const startCycle = useCallback(() => {
    if (!hasMultiple || intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % galleryImages.length);
    }, 1400);
  }, [hasMultiple, galleryImages.length]);

  const stopCycle = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setActiveIdx(0);
  }, []);

  function goTo(idx: number, e?: React.MouseEvent | React.TouchEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    const len = galleryImages.length;
    setActiveIdx(((idx % len) + len) % len);
  }

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchEndX.current = null;
  }
  function onTouchMove(e: React.TouchEvent) {
    touchEndX.current = e.touches[0]?.clientX ?? null;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goTo(activeIdx + 1, e);
      else goTo(activeIdx - 1, e);
    }
    touchStartX.current = null;
    touchEndX.current = null;
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card card-soft transition-transform duration-300 hover:-translate-y-1">
      <div
        className="relative overflow-hidden bg-muted select-none"
        onMouseEnter={startCycle}
        onMouseLeave={stopCycle}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={product.title} draggable={false}>
          <div className="relative aspect-square w-full overflow-hidden">
            {galleryImages.map((img, idx) => (
              <img
                key={`${product.id}-${idx}`}
                src={img}
                alt={idx === 0 ? product.title : `${product.title} photo ${idx + 1}`}
                width={800}
                height={800}
                loading={priority && idx === 0 ? "eager" : "lazy"}
                fetchPriority={priority && idx === 0 ? "high" : "auto"}
                decoding="async"
                draggable={false}
                className={[
                  "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
                  idx === activeIdx ? "opacity-100" : "opacity-0 pointer-events-none",
                ].join(" ")}
              />
            ))}
          </div>
        </Link>

        {product.badge ? (
          <span className="absolute left-2 top-2 z-10 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-primary-foreground shadow sm:left-3 sm:top-3 sm:px-3 sm:text-xs">
            {product.badge}
          </span>
        ) : null}

        <button
          type="button"
          aria-label="Add to wishlist"
          className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-card/90 text-muted-foreground shadow backdrop-blur-sm transition-colors hover:text-primary sm:right-3 sm:top-3 sm:h-9 sm:w-9"
        >
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </button>

        {hasMultiple && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => goTo(activeIdx - 1, e)}
              className="absolute left-1.5 top-1/2 z-10 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full bg-background/85 text-foreground shadow backdrop-blur-sm active:scale-95 opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => goTo(activeIdx + 1, e)}
              className="absolute right-1.5 top-1/2 z-10 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full bg-background/85 text-foreground shadow backdrop-blur-sm active:scale-95 opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {hasMultiple && (
          <div className="absolute bottom-2 left-0 right-0 z-10 flex justify-center gap-1.5">
            {galleryImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Image ${idx + 1}`}
                onClick={(e) => goTo(idx, e)}
                className={[
                  "h-1.5 rounded-full shadow transition-all duration-300",
                  idx === activeIdx ? "w-4 bg-white" : "w-1.5 bg-white/55",
                ].join(" ")}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-accent sm:text-xs">
          {product.category}
        </p>
        <h3 className="text-sm font-bold leading-snug text-foreground sm:text-base">
          <Link to="/product/$slug" params={{ slug: product.slug }} className="transition-colors hover:text-primary">
            {product.title}
          </Link>
        </h3>
        <div className="mt-auto flex items-baseline gap-1.5 pt-1.5 sm:gap-2 sm:pt-2">
          <span className="text-base font-extrabold text-foreground sm:text-lg">{pkr(product.price)}</span>
          {product.compareAt ? (
            <span className="text-xs text-muted-foreground line-through sm:text-sm">{pkr(product.compareAt)}</span>
          ) : null}
        </div>
        <Button asChild size="sm" className="mt-2 w-full rounded-full font-extrabold sm:mt-3">
          <Link to="/product/$slug" params={{ slug: product.slug }}>
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            View product
          </Link>
        </Button>
      </div>
    </article>
  );
}
