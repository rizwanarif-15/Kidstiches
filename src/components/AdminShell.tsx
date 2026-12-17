import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Image, LayoutDashboard, LogOut, Package, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/lib/admin-auth";
import { customerName, STATUS_LABEL, useOrders } from "@/lib/orders";
import { pkr } from "@/data/products";
import logo from "@/assets/logo.png";

export function AdminShell({ children }: { children: ReactNode }) {
  const { logout, currentUser } = useAdminAuth();
  const { ready, orders, unreadCount, markSeen, markAllSeen } = useOrders();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const primed = useRef(false);
  const knownIds = useRef(new Set<string>());

  useEffect(() => {
    if (!ready) return;
    if (!primed.current) {
      knownIds.current = new Set(orders.map((order) => order.id));
      primed.current = true;
      return;
    }
    for (const order of orders) {
      if (knownIds.current.has(order.id)) continue;
      knownIds.current.add(order.id);
      toast.success(`New order ${order.id}`, { description: `${customerName(order.customer)} · ${pkr(order.total)}` });
    }
  }, [ready, orders]);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  const unread = orders.filter((order) => !order.seen).slice(0, 8);
  const nav = [
    { to: "/admin/dashboard" as const, label: "Dashboard", icon: LayoutDashboard, match: "/admin/dashboard" },
    { to: "/admin/products" as const, label: "Products", icon: Package, match: "/admin/products" },
    { to: "/admin/orders" as const, label: "Orders", icon: ShoppingBag, match: "/admin/orders" },
    { to: "/admin/banners" as const, label: "Banners", icon: Image, match: "/admin/banners" },
  ];

  return (
    <div className="min-h-screen min-w-0 overflow-x-hidden bg-background">
      <div className="h-1 w-full rainbow-bar" />
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <img src={logo} alt="Kids Stitch" width={120} height={60} className="h-9 w-auto max-w-[104px] object-contain sm:h-12 sm:max-w-[120px]" />
            <span className="hidden rounded-full bg-primary px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-primary-foreground min-[380px]:inline-flex">Admin</span>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <div className="relative" ref={panelRef}>
              <Button type="button" variant="ghost" size="icon" className="relative rounded-full" aria-label={unreadCount ? `${unreadCount} new order notifications` : "Notifications"} onClick={() => setOpen((value) => !value)}>
                <Bell className="h-5 w-5" />
                {unreadCount > 0 ? <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-extrabold text-primary-foreground">{unreadCount > 9 ? "9+" : unreadCount}</span> : null}
              </Button>
              {open ? (
                <div className="absolute right-0 top-12 z-50 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-border bg-card p-3 card-soft">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-foreground">Notifications</p>
                    {unreadCount > 0 ? <button type="button" className="text-xs font-bold text-primary" onClick={() => { markAllSeen(); setOpen(false); }}>Mark all read</button> : null}
                  </div>
                  {unread.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No new orders.</p> : (
                    <ul className="mt-3 space-y-2">{unread.map((order) => (
                      <li key={order.id}><Link to="/admin/orders" className="block rounded-xl px-2 py-2 hover:bg-muted" onClick={() => { markSeen(order.id); setOpen(false); }}>
                        <p className="text-sm font-extrabold text-foreground">New order {order.id}</p>
                        <p className="text-xs text-muted-foreground">{customerName(order.customer)} · {pkr(order.total)} · {STATUS_LABEL[order.status]}</p>
                      </Link></li>
                    ))}</ul>
                  )}
                </div>
              ) : null}
            </div>
            {currentUser ? <div className="hidden items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs md:flex">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-[10px] font-extrabold text-primary-foreground">{currentUser.name.slice(0, 2).toUpperCase()}</span>
              <div className="text-left leading-tight"><p className="max-w-[120px] truncate font-extrabold text-foreground">{currentUser.name}</p><p className="text-[10px] text-muted-foreground">{currentUser.role}</p></div>
            </div> : null}
            <Button asChild variant="outline" className="hidden rounded-full font-bold sm:inline-flex"><Link to="/">View store</Link></Button>
            <Button type="button" variant="ghost" size="sm" className="rounded-full px-2 font-bold sm:px-3" onClick={logout}><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Log out</span></Button>
          </div>
        </div>
        <nav aria-label="Admin navigation" className="mx-auto grid max-w-6xl grid-cols-2 gap-1 px-3 pb-2.5 min-[440px]:grid-cols-4 sm:flex sm:gap-2 sm:px-4 sm:pb-3">
          {nav.map((item) => {
            const active = item.match === "/admin/products" ? pathname.startsWith("/admin/products") : pathname === item.match;
            return <Link key={item.to} to={item.to} className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-extrabold transition-colors sm:justify-start sm:gap-2 sm:rounded-full sm:px-4 sm:text-sm ${active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}>
              <item.icon className="h-4 w-4 shrink-0" /><span className="truncate">{item.label}</span>
              {item.to === "/admin/orders" && unreadCount > 0 ? <span className="rounded-full bg-secondary px-1.5 text-[10px] text-secondary-foreground">{unreadCount}</span> : null}
            </Link>;
          })}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl min-w-0 px-3 py-5 sm:px-4 sm:py-8">{children}</main>
    </div>
  );
}
