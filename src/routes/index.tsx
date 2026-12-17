import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { Gift, Truck, Sparkles, Shirt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCatalog } from "@/lib/catalog";


export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Kids Stitch — Playful Clothing & Apparel for Kids" },
      {
        name: "description",
        content:
          "Shop Kids Stitch: bright, comfy and durable clothing for girls and boys — frocks, tees, hoodies, kurta sets and more.",
      },
      { property: "og:title", content: "Kids Stitch — Playful Clothing & Apparel for Kids" },
      {
        property: "og:description",
        content: "Bright, comfy and durable clothing for girls and boys.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
});

const perks = [
  { icon: Truck, title: "Free delivery", text: "On all orders above Rs. 5,000" },
  { icon: Gift, title: "Surprise gift", text: "Unlock on orders above Rs. 10,000" },
  { icon: Shirt, title: "100% cotton", text: "Soft, breathable, skin friendly" },
  { icon: Sparkles, title: "Easy exchange", text: "7 day hassle-free size swap" },
];

function Index() {
  const { products, ready } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState<"All" | "Girls" | "Boys" | "Sale">("All");
  const [activeBanner, setActiveBanner] = useState(0);
  const banners = ["/banner-1.png", "/banner-2.png", "/banner-3.png", "/banner-4.png"];

  useEffect(() => {
    const timer = window.setInterval(() => setActiveBanner((current) => (current + 1) % banners.length), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const displayedProducts = useMemo(() => {
    if (selectedCategory === "All") return products;
    if (selectedCategory === "Girls") {
      return products.filter((p) => p.category?.toLowerCase() === "girls");
    }
    if (selectedCategory === "Boys") {
      return products.filter((p) => p.category?.toLowerCase() === "boys");
    }
    if (selectedCategory === "Sale") {
      return products.filter(
        (p) =>
          p.category?.toLowerCase() === "sale" ||
          p.badge?.toLowerCase() === "sale" ||
          Boolean(p.compareAt && p.compareAt > p.price),
      );
    }
    return products;
  }, [products, selectedCategory]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero banner */}
      <section className="relative overflow-hidden">
        <div className="relative">
          {banners.map((banner, index) => (
            <img
              key={banner}
              src={banner}
              alt={`Kids Stitch collection banner ${index + 1}`}
              width={1920}
              height={912}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              className={`h-[46vw] max-h-[560px] min-h-[260px] w-full object-cover transition-opacity duration-700 ${index === activeBanner ? "relative opacity-100" : "absolute inset-0 opacity-0"}`}
              aria-hidden={index !== activeBanner}
            />
          ))}
        </div>
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2" aria-label="Banner slides">
          {banners.map((banner, index) => (
            <button
              key={banner}
              type="button"
              onClick={() => setActiveBanner(index)}
              aria-label={`Show banner ${index + 1}`}
              aria-current={index === activeBanner ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${index === activeBanner ? "w-7 bg-white" : "w-2.5 bg-white/60"}`}
            />
          ))}
        </div>
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-7xl px-6">
            <div className="max-w-md">
              <p className="text-sm font-extrabold uppercase tracking-[0.3em] text-ink sm:text-base">
                Legacy of comfort
              </p>
              <h1 className="mt-2 text-4xl font-extrabold leading-none text-primary sm:text-6xl lg:text-7xl">
                Kids Stitch
              </h1>
              <p className="mt-3 max-w-sm text-sm font-bold text-ink sm:text-lg">
                Playful clothing & apparel stitched for little adventures.
              </p>
              <Button asChild size="lg" className="mt-6 rounded-full px-8 font-extrabold">
                <a href="#shop">Shop the collection</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 lg:grid-cols-4">
          {perks.map((perk) => (
            <div key={perk.title} className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
                <perk.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-foreground">{perk.title}</p>
                <p className="truncate text-xs text-muted-foreground">{perk.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <main id="shop" className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">Best sellers</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Loved by parents, worn out by kids — in the best way.
            </p>
          </div>
          <Button
            variant="outline"
            className="shrink-0 rounded-full font-bold"
            onClick={() => setSelectedCategory("All")}
          >
            View all ({products.length})
          </Button>
        </div>

        {/* Category Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {(["All", "Girls", "Boys", "Sale"] as const).map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === "All"
                ? products.length
                : cat === "Girls"
                  ? products.filter((p) => p.category?.toLowerCase() === "girls").length
                  : cat === "Boys"
                    ? products.filter((p) => p.category?.toLowerCase() === "boys").length
                    : products.filter(
                        (p) =>
                          p.category?.toLowerCase() === "sale" ||
                          p.badge?.toLowerCase() === "sale" ||
                          Boolean(p.compareAt && p.compareAt > p.price),
                      ).length;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-5 py-2 text-xs font-extrabold transition-all ${
                  active
                    ? cat === "Sale"
                      ? "bg-destructive text-destructive-foreground shadow-sm"
                      : "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {cat === "Sale" ? "🔥 Sale" : cat} ({count})
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {!ready ? (
            Array.from({ length: 8 }).map((_, index) => (
              <article
                key={`product-skeleton-${index}`}
                aria-hidden="true"
                className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div className="aspect-square w-full bg-muted" />
                <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
                  <div className="h-3 w-1/3 rounded bg-muted" />
                  <div className="h-4 w-4/5 rounded bg-muted" />
                  <div className="mt-2 h-5 w-1/2 rounded bg-muted" />
                  <div className="mt-2 h-9 w-full rounded-full bg-muted" />
                </div>
              </article>
            ))
          ) : displayedProducts.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-dashed border-border bg-card/60 p-12 text-center card-soft">
              <Sparkles className="mx-auto h-8 w-8 text-primary/60" />
              <p className="mt-3 text-base font-extrabold text-foreground">
                {products.length === 0
                  ? "New collection coming soon!"
                  : `No products currently in ${selectedCategory} collection.`}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {products.length === 0
                  ? "We are currently preparing fresh arrivals for you. Check back shortly!"
                  : "Try checking another category above."}
              </p>
            </div>
          ) : (
            displayedProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
