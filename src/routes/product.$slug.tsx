import { useState, useRef } from "react";
import { createFileRoute, notFound, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, Share2, Truck, Sparkles, Shirt, Ruler, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard } from "@/components/ProductCard";
import { pkr, sizes, type Product } from "@/data/products";
import { readCatalog, useCatalog } from "@/lib/catalog";
import sizeChartImg from "@/assets/size-chart.jpg";

export const Route = createFileRoute("/product/$slug")({
  ssr: false,
  loader: ({ params }) => {
    const product = readCatalog().find((item) => item.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Product unavailable — Kids Stitch" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { product } = loaderData;
    const title = `${product.title} — Kids Stitch`;
    return {
      meta: [
        { title },
        { name: "description", content: product.description },
        { property: "og:title", content: title },
        { property: "og:description", content: product.description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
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
  const { product: loaderProduct } = Route.useLoaderData();
  const { products } = useCatalog();
  const product = products.find((item) => item.slug === slug) ?? loaderProduct;
  const [size, setSize] = useState<string>(sizes[2] ?? "3-4Y");
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  if (!product) {
    return (
      <div className="p-16 text-center">
        <h1 className="text-2xl font-extrabold text-foreground">Product not found</h1>
        <Link to="/" className="mt-4 inline-block font-bold text-primary underline">
          Back to shop
        </Link>
      </div>
    );
  }

  const galleryImages: string[] =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];

  const activeImage =
    selectedImage && galleryImages.includes(selectedImage)
      ? selectedImage
      : galleryImages[0] ?? product.image;

  function handleAdd() {
    addItem({
      slug: product.slug,
      title: product.title,
      image: activeImage || product.image,
      price: product.price,
      size,
      qty,
    });
    toast.success(`${product.title} added to cart`, { description: `Size ${size} · Qty ${qty}` });
  }

  const related: Product[] = products.filter((p) => p.slug !== product.slug).slice(0, 4);
  const discount = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-6 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          <span className="px-2">/</span>
          <span className="text-foreground">{product.title}</span>
        </nav>

        <div className="grid gap-6 lg:gap-10 lg:grid-cols-2 items-start">
          {/* ── Gallery with swipe support ── */}
          <div className="flex flex-col gap-3 w-full lg:sticky lg:top-24">
            <div
              className="relative aspect-square w-full overflow-hidden rounded-3xl border border-border bg-muted shadow-sm select-none"
              onTouchStart={(e) => { touchStartX.current = e.touches[0]?.clientX ?? null; }}
              onTouchMove={(e) => { touchEndX.current = e.touches[0]?.clientX ?? null; }}
              onTouchEnd={() => {
                if (touchStartX.current === null || touchEndX.current === null) return;
                const diff = touchStartX.current - touchEndX.current;
                if (Math.abs(diff) > 40) {
                  const idx = diff > 0
                    ? (galleryImages.indexOf(activeImage) + 1) % galleryImages.length
                    : (galleryImages.indexOf(activeImage) - 1 + galleryImages.length) % galleryImages.length;
                  setSelectedImage(galleryImages[idx] ?? null);
                }
                touchStartX.current = null;
                touchEndX.current = null;
              }}
            >
              <img
                src={activeImage}
                alt={product.title}
                width={1000}
                height={1000}
                className="h-full w-full object-cover transition-opacity duration-300"
              />
              {/* Prev/Next arrows */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => {
                      const cur = galleryImages.indexOf(activeImage);
                      setSelectedImage(galleryImages[(cur - 1 + galleryImages.length) % galleryImages.length] ?? null);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 grid h-9 w-9 place-items-center rounded-full bg-background/85 shadow backdrop-blur-sm transition-opacity opacity-80 hover:opacity-100 active:scale-95"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => {
                      const cur = galleryImages.indexOf(activeImage);
                      setSelectedImage(galleryImages[(cur + 1) % galleryImages.length] ?? null);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 grid h-9 w-9 place-items-center rounded-full bg-background/85 shadow backdrop-blur-sm transition-opacity opacity-80 hover:opacity-100 active:scale-95"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  {/* Dot indicators */}
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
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
            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-accent">
              Kids Stitch · {product.category}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold uppercase leading-tight text-foreground sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {product.compareAt ? (
                <span className="text-base text-muted-foreground line-through">
                  {pkr(product.compareAt)}
                </span>
              ) : null}
              <span className="text-2xl font-extrabold text-foreground">{pkr(product.price)}</span>
              {discount ? (
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-extrabold uppercase text-primary-foreground">
                  {discount}% off
                </span>
              ) : null}
            </div>

            <button
              type="button"
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-primary"
            >
              <Share2 className="h-4 w-4" /> Share
            </button>

            {/* Sizes */}
            <div className="mt-6">
              <p className="text-sm font-extrabold text-foreground">Size</p>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    aria-pressed={size === s}
                    className={`rounded-full border px-3 py-2 text-sm font-bold transition-colors ${
                      size === s
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary"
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
              Fast delivery across Pakistan — cash on delivery available.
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
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-foreground">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
