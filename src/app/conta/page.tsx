import { requireUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/AppHeader";
import { AccountView } from "@/components/account/AccountView";

export default async function ContaPage() {
  const { user, demoMode } = await requireUser();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} demoMode={demoMode} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <AccountView user={user} />
      </main>
      <footer className="border-t border-hud-border px-4 py-4 text-center text-xs text-hud-muted">
        CENTRAL FLEX © 2026 · Conexão protegida e monitorada pelo ADM
      </footer>
    </div>
  );
}
