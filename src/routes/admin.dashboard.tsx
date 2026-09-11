import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Package, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/lib/catalog";
import { STATUS_LABEL, customerName, useOrders } from "@/lib/orders";
import { pkr } from "@/data/products";
import { AdminUserManagement } from "@/components/AdminUserManagement";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboardPage,
  head: () => ({
    meta: [
      { title: "Admin dashboard — Kids Stitch" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminDashboardPage() {
  const { products } = useCatalog();
  const { orders, unreadCount, newCount, processingCount, setStatus } = useOrders();
  const recent = orders.slice(0, 6);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage products and COD orders. Storefront updates as soon as you save.
          </p>
        </div>
        <Button asChild className="rounded-full font-extrabold">
          <Link to="/admin/products/new">Add product</Link>
        </Button>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Products" value={String(products.length)} hint="Live on the shop" />
        <StatCard icon={ShoppingBag} label="Total orders" value={String(orders.length)} hint="From checkout" />
        <StatCard
          icon={Sparkles}
          label="New orders"
          value={String(newCount)}
          hint={unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
        />
        <StatCard icon={Clock} label="Processing" value={String(processingCount)} hint="In the pipeline" />
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-foreground">Recent orders</h2>
            <Link to="/admin/orders" className="text-sm font-bold text-primary underline underline-offset-4">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-border bg-card px-6 py-12 text-center card-soft">
              <p className="font-extrabold text-foreground">No orders yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                When a customer completes checkout, the order and a notification appear here.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border rounded-3xl border border-border bg-card card-soft">
              {recent.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
                  <div className="min-w-0">
                    <p className="font-extrabold text-foreground">
                      {order.id}
                      {!order.seen ? (
                        <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-extrabold uppercase text-primary-foreground">
                          New
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {customerName(order.customer)} · {order.items.length} item
                      {order.items.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-extrabold text-foreground">{pkr(order.total)}</p>
                    {order.status === "new" ? (
                      <Button
                        size="sm"
                        className="rounded-full font-bold"
                        onClick={() => setStatus(order.id, "processing")}
                      >
                        Start processing
                      </Button>
                    ) : (
                      <span className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
                        {STATUS_LABEL[order.status]}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-foreground">Catalog</h2>
            <Link to="/admin/products" className="text-sm font-bold text-primary underline underline-offset-4">
              Manage
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border rounded-3xl border border-border bg-card card-soft">
            {products.slice(0, 6).map((product) => (
              <li key={product.id} className="flex items-center gap-3 px-4 py-3">
                <img src={product.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold text-foreground">{product.title}</p>
                  <p className="text-xs text-muted-foreground">{product.category}</p>
                </div>
                <p className="text-sm font-bold text-foreground">{pkr(product.price)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Admin Team & Access Management */}
      <section className="mt-10">
        <AdminUserManagement />
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 card-soft">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-2xl font-extrabold text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
