import { requireAdmin } from "@/lib/auth/session";
import { fetchAdminDashboardData } from "@/lib/admin/admin-repository";
import { AppHeader } from "@/components/layout/AppHeader";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default async function AdminPage() {
  const { user, demoMode } = await requireAdmin();
  const data = await fetchAdminDashboardData();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} demoMode={demoMode} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <AdminDashboard
          initialItems={data.items}
          initialOrders={data.orders}
          initialCoupons={data.coupons}
          errorMessage={data.error}
        />
      </main>
      <footer className="border-t border-hud-border px-4 py-4 text-center text-xs text-hud-muted">
        CENTRAL FLEX © 2026 · Painel Administrativo
      </footer>
    </div>
  );
}
