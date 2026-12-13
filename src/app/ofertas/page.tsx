import { requireUser } from "@/lib/auth/session";
import { fetchBuyerCatalog } from "@/lib/data/buyer-repository";
import { AppHeader } from "@/components/layout/AppHeader";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";

export default async function OfertasPage() {
  const { user, demoMode } = await requireUser();
  const { items, error } = await fetchBuyerCatalog();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} demoMode={demoMode} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <CatalogBrowser items={items} errorMessage={error} />
      </main>
      <footer className="border-t border-hud-border px-4 py-4 text-center text-xs text-hud-muted">
        CENTRAL FLEX © 2026 · Conexão protegida e monitorada pelo ADM
      </footer>
    </div>
  );
}
