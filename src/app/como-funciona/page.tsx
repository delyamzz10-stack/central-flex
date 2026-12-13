import { getCurrentSession } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/AppHeader";
import { HowItWorksView } from "@/components/public/HowItWorksView";

export default async function ComoFuncionaPage() {
  const { user, demoMode } = await getCurrentSession();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} demoMode={demoMode} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <HowItWorksView isAuthenticated={Boolean(user)} />
      </main>
      <footer className="border-t border-hud-border px-4 py-4 text-center text-xs text-hud-muted">
        CENTRAL FLEX © 2026 · Conexão protegida e monitorada pelo ADM
      </footer>
    </div>
  );
}
