import { Link } from "@tanstack/react-router";
import { Search, User, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import logo from "@/assets/logo.png";

export function SiteHeader() {
  const { count } = useCart();

  return (
    <>
      <div className="bg-sunny py-2.5 text-center text-sm font-extrabold text-sunny-foreground">
        New Autumn Drop is live — order before 20th for express delivery!
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
          <button
            type="button"
            aria-label="Search"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-muted"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link to="/" className="mx-auto flex min-w-0 items-center justify-center">
            <img
              src={logo}
              alt="Kids Stitch logo"
              width={220}
              height={120}
              className="h-16 w-auto object-contain sm:h-20"
            />
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Account"
              className="grid h-10 w-10 place-items-center rounded-full text-foreground transition-colors hover:bg-muted"
            >
              <User className="h-5 w-5" />
            </button>
            <Link
              to="/cart"
              aria-label={`Cart, ${count} items`}
              className="relative grid h-10 w-10 place-items-center rounded-full text-foreground transition-colors hover:bg-muted"
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-extrabold text-primary-foreground">
                  {count}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        <nav className="flex items-center justify-center gap-8 pb-3 text-sm font-extrabold uppercase tracking-widest">
          <Link
            to="/"
            activeProps={{ className: "text-primary underline underline-offset-8" }}
            className="text-foreground transition-colors hover:text-primary"
          >
            Home
          </Link>
          <Link to="/girls" className="text-foreground transition-colors hover:text-primary" activeProps={{ className: "text-primary underline underline-offset-8" }}>
            Girls
          </Link>
          <Link to="/boys" className="text-foreground transition-colors hover:text-primary" activeProps={{ className: "text-primary underline underline-offset-8" }}>
            Boys
          </Link>
          <Link
            to="/"
            hash="shop"
            className="hidden text-foreground transition-colors hover:text-primary sm:inline"
          >
            Sale
          </Link>
        </nav>
        <div className="h-1 w-full rainbow-bar" />
      </header>
    </>
  );
}
