import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCatalog } from "@/lib/catalog";

export const Route = createFileRoute("/girls")({
  component: CollectionPage,
  head: () => ({
    meta: [
      { title: "Girls Collection — Kids Stitch" },
      { name: "description", content: "Shop the latest Girls clothing collection at Kids Stitch." },
    ],
  }),
});

function CollectionPage() {
  const { products, ready } = useCatalog();
  const collectionProducts = products.filter(
    (product) => product.category?.trim().toLowerCase() === "girls",
  );

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto min-h-[55vh] max-w-7xl px-4 py-10 sm:py-14">
        <div className="mb-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-primary">Kids Stitch collection</p>
          <h1 className="mt-2 text-3xl font-extrabold text-foreground sm:text-5xl">Girls Collection</h1>
          <p className="mt-3 text-sm text-muted-foreground">Discover comfortable, playful styles made for little adventures.</p>
        </div>

        {!ready ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-border bg-card">
                <div className="aspect-square bg-muted" />
                <div className="space-y-3 p-4"><div className="h-3 w-1/3 rounded bg-muted" /><div className="h-4 w-4/5 rounded bg-muted" /><div className="h-8 rounded bg-muted" /></div>
              </div>
            ))}
          </div>
        ) : collectionProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
            <Sparkles className="mx-auto h-9 w-9 text-primary/70" />
            <h2 className="mt-4 text-lg font-extrabold text-foreground">New styles coming soon!</h2>
            <p className="mt-2 text-sm text-muted-foreground">We are preparing the Girls collection. Please check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {collectionProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
