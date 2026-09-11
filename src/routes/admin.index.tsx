import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminAuth } from "@/lib/admin-auth";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/admin/")({
  component: AdminLoginPage,
  head: () => ({
    meta: [
      { title: "Admin login — Kids Stitch" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    const result = login(email, password);
    if (!result.success) {
      setError(result.error || "Wrong email or password.");
      setLoading(false);
      return;
    }
    setError(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="h-1 w-full rainbow-bar" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <Link to="/" className="mx-auto">
          <img
            src={logo}
            alt="Kids Stitch"
            width={180}
            height={90}
            className="h-16 w-auto object-contain"
          />
        </Link>
        <h1 className="mt-6 text-center text-3xl font-extrabold text-foreground">Admin Login</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Sign in to access your dashboard and manage store orders.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="mt-8 rounded-3xl border border-border bg-card p-6 card-soft"
        >
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="rizwan.arif1565@gmail.com"
              required
              className="mt-1.5 rounded-xl"
            />
          </div>
          <div className="mt-4">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
              className="mt-1.5 rounded-xl"
            />
          </div>
          {error ? (
            <p className="mt-3 text-xs font-bold text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <Button
            type="submit"
            size="lg"
            disabled={loading}
            className="mt-6 w-full rounded-full font-extrabold"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <Link
          to="/"
          className="mt-6 text-center text-sm font-bold text-primary underline underline-offset-4"
        >
          Back to store
        </Link>
      </main>
    </div>
  );
}

