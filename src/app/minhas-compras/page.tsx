import { requireUser } from "@/lib/auth/session";
import { fetchBuyerOrders } from "@/lib/data/buyer-repository";
import { AppHeader } from "@/components/layout/AppHeader";
import { OrdersDashboard } from "@/components/orders/OrdersDashboard";

export default async function MinhasComprasPage() {
  const { user, demoMode } = await requireUser();
  const { orders, error } = await fetchBuyerOrders(user.id);

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} demoMode={demoMode} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <OrdersDashboard orders={orders} errorMessage={error} />
      </main>
      <footer className="border-t border-hud-border px-4 py-4 text-center text-xs text-hud-muted">
        CENTRAL FLEX © 2026 · Conexão protegida e monitorada pelo ADM
      </footer>
    </div>
  );
}
