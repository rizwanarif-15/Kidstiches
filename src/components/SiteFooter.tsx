import logo from "@/assets/kidstitch-logo.png.asset.json";

export function SiteFooter() {
  return (
    <footer className="mt-8">
      <div className="h-1 w-full rainbow-bar" />
      <div className="bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3">
          <div>
            <img
              src={logo.url}
              alt="Kids Stitch"
              width={200}
              height={200}
              loading="lazy"
              className="h-20 w-auto object-contain"
            />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-foreground">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Girls</li>
              <li>Boys</li>
              <li>New arrivals</li>
              <li>Sale</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-foreground">Help</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Size guide</li>
              <li>Shipping & returns</li>
              <li>Contact us</li>
            </ul>
          </div>
        </div>
        <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Kids Stitch. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
