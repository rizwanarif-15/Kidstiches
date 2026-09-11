import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.png";

export function SiteFooter() {
  const phoneFormatted = "0370 4640528";
  const phoneRaw = "03704640528";
  const email = "Kidsstitch7@gmail.com";
  const whatsappUrl = "https://wa.me/923704640528";
  const instagramUrl = "https://www.instagram.com/kids.stitch?stkn=MTdhOHR2ejR6emgzOQ==";
  const tiktokUrl = "https://www.tiktok.com/@kidsstitch";
  const facebookUrl = "https://www.facebook.com/share/1DhTABmzD8/";

  return (
    <footer className="mt-12">
      <div className="h-1 w-full rainbow-bar" />
      <div className="bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Social Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <img
                src={logo}
                alt="Kids Stitch"
                width={200}
                height={100}
                loading="lazy"
                className="h-20 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Bright, comfy and durable clothing stitched with love for little adventures across Pakistan.
            </p>

            {/* Social Icons */}
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                Follow Us
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                {/* Instagram */}
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kids Stitch on Instagram"
                  className="grid h-10 w-10 place-items-center rounded-full bg-muted text-foreground transition-all duration-200 hover:scale-105 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-purple-600 hover:text-white"
                >
                  <InstagramIcon className="h-5 w-5" />
                </a>

                {/* TikTok */}
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kids Stitch on TikTok"
                  className="grid h-10 w-10 place-items-center rounded-full bg-muted text-foreground transition-all duration-200 hover:scale-105 hover:bg-black hover:text-white"
                >
                  <TikTokIcon className="h-5 w-5" />
                </a>

                {/* Facebook */}
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kids Stitch on Facebook"
                  className="grid h-10 w-10 place-items-center rounded-full bg-muted text-foreground transition-all duration-200 hover:scale-105 hover:bg-[#1877F2] hover:text-white"
                >
                  <FacebookIcon className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Shop Column */}
          <div>
            <h3 className="text-base font-extrabold text-foreground">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm font-bold text-muted-foreground">
              <li>
                <Link to="/" hash="shop" className="transition-colors hover:text-primary">
                  Girls Collection
                </Link>
              </li>
              <li>
                <Link to="/" hash="shop" className="transition-colors hover:text-primary">
                  Boys Collection
                </Link>
              </li>
              <li>
                <Link to="/" hash="shop" className="transition-colors hover:text-primary">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/" hash="shop" className="transition-colors hover:text-primary">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link to="/" hash="shop" className="transition-colors hover:text-primary">
                  Special Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Help & Policies */}
          <div>
            <h3 className="text-base font-extrabold text-foreground">Customer Care</h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Cash on Delivery across Pakistan</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Free delivery over Rs. 5,000</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>7-day hassle-free size exchange</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>100% premium soft cotton</span>
              </li>
            </ul>
          </div>

          {/* Contact & Phone */}
          <div>
            <h3 className="text-base font-extrabold text-foreground">Get in Touch</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Have questions about sizes, orders, or delivery? Reach out to us directly:
            </p>

            <div className="mt-4 space-y-2.5">
              {/* Phone call link */}
              <a
                href={`tel:${phoneRaw}`}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-2.5 transition-colors hover:border-primary/40 hover:bg-muted"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground transition-transform group-hover:scale-105">
                  <PhoneIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                    Call Us
                  </p>
                  <p className="truncate text-xs font-extrabold text-foreground group-hover:text-primary sm:text-sm">
                    {phoneFormatted}
                  </p>
                </div>
              </a>

              {/* WhatsApp chat link */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-2xl border border-border bg-emerald-500/10 p-2.5 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/15"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white transition-transform group-hover:scale-105">
                  <WhatsAppIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    WhatsApp Chat
                  </p>
                  <p className="truncate text-xs font-extrabold text-emerald-950 dark:text-emerald-100 sm:text-sm">
                    {phoneFormatted}
                  </p>
                </div>
              </a>

              {/* Email link */}
              <a
                href={`mailto:${email}`}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-2.5 transition-colors hover:border-primary/40 hover:bg-muted"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground transition-transform group-hover:scale-105">
                  <MailIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                    Email Us
                  </p>
                  <p className="truncate text-xs font-extrabold text-foreground group-hover:text-primary sm:text-sm">
                    {email}
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Kids Stitch. All rights reserved. Handcrafted with care.</p>
        </div>
      </div>
    </footer>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.95-4.52V8.06a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-.95.51z" />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.031 2C6.495 2 2 6.495 2 12.031c0 1.766.46 3.424 1.266 4.869L2 22l5.242-1.258c1.402.775 3.011 1.289 4.789 1.289 5.536 0 10.031-4.495 10.031-10.031S17.567 2 12.031 2zm5.836 14.199c-.244.688-1.229 1.298-1.996 1.464-.525.114-1.21.206-3.518-.75-2.951-1.222-4.85-4.225-4.997-4.421-.143-.196-1.19-1.583-1.19-3.014 0-1.431.751-2.136 1.018-2.428.267-.293.584-.366.779-.366.195 0 .39.002.56.01.18.01.423-.069.662.505.244.584.829 2.023.902 2.17.073.146.122.317.024.512-.098.195-.146.317-.293.488-.146.171-.307.382-.439.512-.146.146-.3.305-.13.598.17.293.759 1.252 1.628 2.026 1.118.995 2.06 1.303 2.353 1.45.293.146.463.122.634-.073.17-.195.731-.854.927-1.146.195-.293.39-.244.658-.146.268.098 1.707.805 2 .951.293.146.488.22.56.341.073.122.073.707-.171 1.395z" />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}


