import { useState, useRef, useEffect, useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, Share2, Truck, Sparkles, Shirt, Ruler, ChevronLeft, ChevronRight, Loader2, Eye, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard } from "@/components/ProductCard";
import { pkr, sizes, type Product } from "@/data/products";
import { useCatalog } from "@/lib/catalog";
import { productsApi } from "@/lib/api";
import sizeChartImg from "@/assets/size-chart.jpg";

export const Route = createFileRoute("/product/$slug")({
  ssr: false,
  component: ProductPage,
  errorComponent: ({ error }) => (
    <div className="p-10 text-center" role="alert">
      {error.message}
    </div>
  ),
  notFoundComponent: () => (
    <div className="p-16 text-center">
      <h1 className="text-2xl font-extrabold text-foreground">Product not found</h1>
      <Link to="/" className="mt-4 inline-block font-bold text-primary underline">
        Back to shop
      </Link>
    </div>
  ),
});

const highlights = [
  { icon: Shirt, label: "100% Cotton" },
  { icon: Truck, label: "Cash on Delivery" },
  { icon: Sparkles, label: "Premium Stitching" },
  { icon: Ruler, label: "Easy Returns" },
];

const bullets = [
  "2-12 years",
  "100% cotton jersey",
  "Breathable fabric",
  "Awesome printing",
  "Premium quality fabric that withstands everyday wear and washing",
  "Handcrafted with care so every piece feels as special as your child",
];

function ProductPage() {
  const { slug } = Route.useParams();
  const { products, ready } = useCatalog();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);

  const [size, setSize] = useState<string>(sizes[2] ?? "3-4Y");
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Dynamic high demand count calculation: based on slug hash + subtle time shift
  const cartCount = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < slug.length; i++) {
      hash = (hash << 5) - hash + slug.charCodeAt(i);
      hash |= 0;
    }
    // Realistic number between 19 and 48
    return Math.abs(hash % 30) + 19;
  }, [slug]);

  useEffect(() => {
    // 1. Try finding in current loaded catalog
    const found = products.find((item) => item.slug === slug);
    if (found) {
      setProduct(found);
      setLoading(false);
      return;
    }

    // 2. If catalog is ready and not found, or catalog is still loading, fetch directly by slug from backend
    let cancelled = false;
    productsApi
      .getBySlug(slug)
      .then((res) => {
        if (!cancelled && res?.data) {
          const p = res.data;
          setProduct({
            id: p.id,
            slug: p.slug,
            title: p.title,
            category: p.category,
            price: Number(p.price),
            compareAt: p.compareAt != null ? Number(p.compareAt) : undefined,
            image: p.image,
            images: p.images ?? [p.image],
            badge: p.badge ?? undefined,
            description: p.description,
          });
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled && ready) {
          setNotFoundState(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, products, ready]);

  if (loading && !product) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="flex h-96 flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-bold text-muted-foreground">Loading product details...</p>
        </div>
        <SiteFooter />
      </div>
    );
  }

  if (notFoundState || !product) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="p-16 text-center">
          <h1 className="text-2xl font-extrabold text-foreground">Product not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">This product might have been removed or the URL is incorrect.</p>
          <Link to="/" className="mt-4 inline-block font-bold text-primary underline">
            Back to shop
          </Link>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
      : null;

  const galleryImages: string[] =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];

  const activeImage = selectedImage ?? galleryImages[0] ?? product.image;
  const activeIndex = galleryImages.indexOf(activeImage);

  function prevImage() {
    if (galleryImages.length <= 1) return;
    const nextIdx = activeIndex <= 0 ? galleryImages.length - 1 : activeIndex - 1;
    setSelectedImage(galleryImages[nextIdx] ?? null);
  }

  function nextImage() {
    if (galleryImages.length <= 1) return;
    const nextIdx = activeIndex >= galleryImages.length - 1 ? 0 : activeIndex + 1;
    setSelectedImage(galleryImages[nextIdx] ?? null);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    touchEndX.current = e.changedTouches[0]?.clientX ?? null;
    if (touchStartX.current === null || touchEndX.current === null) return;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextImage();
      else prevImage();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  }

  function handleAdd() {
    if (!product) return;
    addItem({
      slug: product.slug,
      title: product.title,
      price: product.price,
      image: product.image,
      size,
      qty,
    });
    toast.success(`Added ${product.title} (${size}) to cart`);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div className="space-y-4">
            <div
              className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-card shadow-sm card-soft select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={activeImage}
                alt={product.title}
                width={1000}
                height={1000}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover transition-all duration-300"
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 text-foreground shadow backdrop-blur-sm transition hover:bg-background"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 text-foreground shadow backdrop-blur-sm transition hover:bg-background"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={`${idx}-${img.slice(0, 16)}`}
                        type="button"
                        aria-label={`Image ${idx + 1}`}
                        onClick={() => setSelectedImage(img)}
                        className={[
                          "h-1.5 rounded-full shadow transition-all duration-300",
                          img === activeImage ? "w-5 bg-white" : "w-1.5 bg-white/55",
                        ].join(" ")}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {galleryImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 pt-0.5 sm:gap-3 items-center">
                {galleryImages.map((img, idx) => {
                  const isCurrent = img === activeImage;
                  return (
                    <button
                      type="button"
                      key={`${idx}-${img.slice(0, 20)}`}
                      onClick={() => setSelectedImage(img)}
                      className={[
                        "relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 aspect-square overflow-hidden rounded-xl border-2 transition-all sm:rounded-2xl",
                        isCurrent
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-border opacity-60 hover:opacity-100",
                      ].join(" ")}
                      aria-label={`View photo ${idx + 1}`}
                    >
                      <img
                        src={img}
                        alt={`${product.title} thumbnail ${idx + 1}`}
                        width={160}
                        height={160}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            {/* Rating Stars preview */}
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-1 text-xs font-bold text-muted-foreground">(4.9/5)</span>
            </div>

            <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.3em] text-accent">
              Kids Stitch • {product.category}
            </p>
            <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              {product.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-extrabold tracking-tight text-foreground">{pkr(product.price)}</span>
              {product.compareAt ? (
                <span className="text-lg text-muted-foreground line-through">
                  {pkr(product.compareAt)}
                </span>
              ) : null}
              {discount ? (
                <span className="rounded-md bg-destructive px-2.5 py-1 text-xs font-black uppercase text-white shadow-sm">
                  SAVE {discount}%
                </span>
              ) : null}
            </div>

            {/* High Demand Cart Urgency Box (Dynamic) */}
            <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-border/80 bg-card/60 p-4 shadow-sm backdrop-blur-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500 ring-4 ring-red-50/50">
                <Eye className="h-5 w-5 stroke-[2.2]" />
              </div>
              <div className="text-sm leading-snug">
                <span className="font-extrabold text-foreground">High Demand: </span>
                <span className="font-semibold text-foreground/80">
                  <strong className="font-bold text-foreground">{cartCount} people</strong> have this in their cart right now.
                </span>
              </div>
            </div>

            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
            >
              <Share2 className="h-4 w-4" /> Share
            </button>

            {/* Sizes */}
            <div className="mt-6">
              <p className="text-sm font-extrabold text-foreground">
                Size: <span className="font-bold text-muted-foreground">{size}</span>
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    aria-pressed={size === s}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition-all sm:text-sm ${
                      size === s
                        ? "border-foreground bg-foreground text-background shadow-sm"
                        : "border-border bg-card text-foreground hover:border-foreground/50"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-6">
              <p className="text-sm font-extrabold text-foreground">Quantity</p>
              <div className="mt-2 inline-flex items-center gap-4 rounded-full border border-border bg-card px-4 py-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="text-foreground"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-extrabold text-foreground">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  className="text-foreground"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <Button size="lg" onClick={handleAdd} className="w-full rounded-full font-extrabold">
                Add to cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  handleAdd();
                  navigate({ to: "/checkout" });
                }}
                className="w-full rounded-full font-extrabold"
              >
                Buy it now
              </Button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {highlights.map((h) => (
                <div
                  key={h.label}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-card px-2 py-3 text-center"
                >
                  <h.icon className="h-5 w-5 text-primary" />
                  <span className="text-xs font-bold text-foreground">{h.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl bg-muted px-4 py-3 text-sm font-bold text-foreground">
              Fast delivery across Pakistan • cash on delivery available.
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              NOTE: Colours may slightly vary due to photography lighting and screen display
              settings.
            </p>

            {/* Size chart */}
            <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-sm card-soft">
              <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-3">
                <Ruler className="h-4 w-4 text-primary" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                  Size Guide & Measurements
                </span>
              </div>
              <img
                src={sizeChartImg}
                alt="Kids Stitch size guide with age, chest, length, and sleeve measurements"
                width={1080}
                height={1440}
                loading="lazy"
                className="w-full object-contain"
              />
            </div>

            <ul className="mt-6 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              {bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>

            <p className="mt-4 text-sm text-muted-foreground">{product.description}</p>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-extrabold text-foreground">You may also like</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
