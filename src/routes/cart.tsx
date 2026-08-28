import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCart, shippingFor } from "@/lib/cart";
import { pkr } from "@/data/products";

export const Route = createFileRoute("/cart")({
  component: CartPage,
  head: () => ({
    meta: [
      { title: "Your Cart — Kids Stitch" },
      {
        name: "description",
        content: "Review the Kids Stitch items in your cart and continue to checkout.",
      },
      { property: "og:title", content: "Your Cart — Kids Stitch" },
      { property: "og:description", content: "Review your Kids Stitch items and checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function CartPage() {
  const { items, subtotal, setQty, removeItem } = useCart();
  const shipping = shippingFor(subtotal);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">Your cart</h1>
          <Link
            to="/"
            hash="shop"
            className="text-sm font-bold text-primary underline underline-offset-4"
          >
            Continue shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 grid place-items-center rounded-3xl border border-border bg-card px-6 py-16 text-center card-soft">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <ShoppingBag className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold text-foreground">Your cart is empty</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add some colourful picks and they will show up right here.
            </p>
            <Button asChild className="mt-6 rounded-full font-extrabold">
              <Link to="/" hash="shop">
                Shop best sellers
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <ul className="divide-y divide-border rounded-3xl border border-border bg-card px-4 card-soft">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[80px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[96px_minmax(0,1fr)_auto]"
                >
                  <Link
                    to="/product/$slug"
                    params={{ slug: item.slug }}
                    className="overflow-hidden rounded-2xl bg-muted"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      width={200}
                      height={200}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0">
                    <Link
                      to="/product/$slug"
                      params={{ slug: item.slug }}
                      className="block text-sm font-extrabold text-foreground hover:text-primary sm:text-base"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">Size: {item.size}</p>
                    <p className="mt-1 text-sm font-bold text-foreground">{pkr(item.price)}</p>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="inline-flex items-center gap-3 rounded-full border border-border px-2 py-1">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQty(item.id, item.qty - 1)}
                          className="grid h-7 w-7 place-items-center rounded-full text-foreground hover:bg-muted"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center text-sm font-extrabold">{item.qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => setQty(item.id, item.qty + 1)}
                          className="grid h-7 w-7 place-items-center rounded-full text-foreground hover:bg-muted"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => removeItem(item.id)}
                        className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition-colors hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="col-span-2 text-right text-base font-extrabold text-foreground sm:col-span-1 sm:self-center">
                    {pkr(item.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>

            <aside className="h-fit rounded-3xl border border-border bg-card p-6 card-soft">
              <h2 className="text-lg font-extrabold text-foreground">Order summary</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-bold text-foreground">{pkr(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="font-bold text-foreground">
                    {shipping === 0 ? "Free" : pkr(shipping)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base">
                  <dt className="font-extrabold text-foreground">Total</dt>
                  <dd className="font-extrabold text-foreground">{pkr(subtotal + shipping)}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">
                Free delivery on orders above Rs. 5,000. Cash on delivery available across Pakistan.
              </p>
              <Button asChild size="lg" className="mt-5 w-full rounded-full font-extrabold">
                <Link to="/checkout">Check out</Link>
              </Button>
            </aside>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
