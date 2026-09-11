import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { AdminShell } from "@/components/AdminShell";
import { AdminAuthProvider, useAdminAuth } from "@/lib/admin-auth";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
  head: () => ({
    meta: [
      { title: "Admin — Kids Stitch" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function AdminLayout() {
  return (
    <AdminAuthProvider>
      <AdminGate>
        <Outlet />
      </AdminGate>
    </AdminAuthProvider>
  );
}

function AdminGate({ children }: { children: ReactNode }) {
  const { ready, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onLogin = pathname === "/admin" || pathname === "/admin/";

  useEffect(() => {
    if (!ready) return;
    if (isAuthenticated && onLogin) {
      void navigate({ to: "/admin/dashboard", replace: true });
      return;
    }
    if (!isAuthenticated && !onLogin) {
      void navigate({ to: "/admin", replace: true });
    }
  }, [ready, isAuthenticated, onLogin, navigate]);

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <p className="text-sm font-bold text-muted-foreground">Loading admin…</p>
      </div>
    );
  }

  if (isAuthenticated && onLogin) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <p className="text-sm font-bold text-muted-foreground">Redirecting to dashboard…</p>
      </div>
    );
  }

  if (!isAuthenticated && !onLogin) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <p className="text-sm font-bold text-muted-foreground">Redirecting to login…</p>
      </div>
    );
  }

  if (onLogin) return <>{children}</>;

  return <AdminShell>{children}</AdminShell>;
}
