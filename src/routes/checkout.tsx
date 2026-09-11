import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Lock, Truck, Wallet } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCart, shippingFor } from "@/lib/cart";
import { useOrders } from "@/lib/orders";
import { pkr } from "@/data/products";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
  head: () => ({
    meta: [
      { title: "Checkout — Kids Stitch" },
      {
        name: "description",
        content: "Complete your Kids Stitch order with cash on delivery across Pakistan.",
      },
      { property: "og:title", content: "Checkout — Kids Stitch" },
      { property: "og:description", content: "Cash on delivery checkout for Kids Stitch orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

const checkoutSchema = z.object({
  email: z.string().trim().email({ message: "Enter a valid email address" }).max(255),
  firstName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().min(1, { message: "Last name is required" }).max(60),
  address: z.string().trim().min(5, { message: "Enter your full address" }).max(200),
  apartment: z.string().trim().max(100).optional(),
  city: z.string().trim().min(2, { message: "City is required" }).max(80),
  postalCode: z.string().trim().max(20).optional(),
  phone: z
    .string()
    .trim()
    .min(10, { message: "Enter a valid phone number" })
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, { message: "Phone can only contain digits and + - ( )" }),
});

type FieldName = keyof z.infer<typeof checkoutSchema>;

const fields: { name: FieldName; label: string; type?: string; span?: boolean }[] = [
  { name: "firstName", label: "First name (optional)" },
  { name: "lastName", label: "Last name" },
  { name: "address", label: "Address", span: true },
  { name: "apartment", label: "Apartment, suite, etc. (optional)", span: true },
  { name: "city", label: "City" },
  { name: "postalCode", label: "Postal code (optional)" },
  { name: "phone", label: "Phone", type: "tel", span: true },
];

function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const { placeOrder } = useOrders();
  const navigate = useNavigate();
  const shipping = shippingFor(subtotal);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [placed, setPlaced] = useState<{ orderId: string; total: number } | null>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const result = checkoutSchema.safeParse(data);

    if (!result.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as FieldName;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    const order = placeOrder({
      customer: {
        email: result.data.email,
        firstName: result.data.firstName || undefined,
        lastName: result.data.lastName,
        address: result.data.address,
        apartment: result.data.apartment || undefined,
        city: result.data.city,
        postalCode: result.data.postalCode || undefined,
        phone: result.data.phone,
      },
      items: items.map(({ slug, title, image, price, size, qty }) => ({
        slug,
        title,
        image,
        price,
        size,
        qty,
      })),
      subtotal,
      shipping,
    });
    setPlaced({
      orderId: order.id,
      total: order.total,
    });
    clear();
  }

  if (placed) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto grid max-w-xl place-items-center px-4 py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-secondary text-secondary-foreground">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold text-foreground">Order confirmed!</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Thank you — your order{" "}
            <span className="font-extrabold text-foreground">{placed.orderId}</span> is placed. You
            will pay {pkr(placed.total)} on delivery. Our team will call you to confirm.
          </p>
          <Button asChild className="mt-6 rounded-full font-extrabold">
            <Link to="/" hash="shop">
              Continue shopping
            </Link>
          </Button>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto grid max-w-xl place-items-center px-4 py-20 text-center">
          <h1 className="text-3xl font-extrabold text-foreground">Nothing to check out</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your cart is empty right now.</p>
          <Button
            asChild
            className="mt-6 rounded-full font-extrabold"
            onClick={() => navigate({ to: "/" })}
          >
            <Link to="/" hash="shop">
              Shop now
            </Link>
          </Button>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form onSubmit={onSubmit} noValidate className="min-w-0">
          <h1 className="text-3xl font-extrabold text-foreground">Checkout</h1>

          <section className="mt-6">
            <h2 className="text-lg font-extrabold text-foreground">Contact</h2>
            <div className="mt-3">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                maxLength={255}
                autoComplete="email"
                className="mt-1.5 rounded-xl"
              />
              {errors.email ? (
                <p className="mt-1 text-xs font-bold text-destructive">{errors.email}</p>
              ) : null}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-extrabold text-foreground">Delivery</h2>
            <div className="mt-3">
              <Label htmlFor="country">Country/Region</Label>
              <Input
                id="country"
                value="Pakistan"
                readOnly
                className="mt-1.5 rounded-xl bg-muted"
              />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.name} className={field.span ? "sm:col-span-2" : undefined}>
                  <Label htmlFor={field.name}>{field.label}</Label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type={field.type ?? "text"}
                    maxLength={200}
                    className="mt-1.5 rounded-xl"
                  />
                  {errors[field.name] ? (
                    <p className="mt-1 text-xs font-bold text-destructive">{errors[field.name]}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-extrabold text-foreground">Shipping method</h2>
            <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-primary bg-secondary/40 px-4 py-3 text-sm font-extrabold text-foreground">
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4" /> Standard (3-5 days)
              </span>
              <span>{shipping === 0 ? "Free" : pkr(shipping)}</span>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-extrabold text-foreground">Payment</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              All transactions are secure and encrypted.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-primary bg-secondary/40 px-4 py-3 text-sm font-extrabold text-foreground">
              <Wallet className="h-4 w-4" /> Cash on Delivery (COD)
            </div>
          </section>

          <Button type="submit" size="lg" className="mt-8 w-full rounded-full font-extrabold">
            <Lock className="h-4 w-4" /> Complete order
          </Button>
        </form>

        <aside className="h-fit rounded-3xl border border-border bg-card p-6 card-soft">
          <h2 className="text-lg font-extrabold text-foreground">Order summary</h2>
          <ul className="mt-4 space-y-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  width={112}
                  height={112}
                  loading="lazy"
                  className="aspect-square w-full rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.size} · Qty {item.qty}
                  </p>
                </div>
                <p className="text-sm font-extrabold text-foreground">
                  {pkr(item.price * item.qty)}
                </p>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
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
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}
