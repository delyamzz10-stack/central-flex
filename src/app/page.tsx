import { isDemoMode } from "@/lib/env";
import { AppHeader } from "@/components/layout/AppHeader";
import { FoundationHero } from "@/components/layout/FoundationHero";

export default function HomePage() {
  const demoMode = isDemoMode();

  return (
    <>
      <AppHeader demoMode={demoMode} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12">
        <FoundationHero />
      </main>
      <footer className="border-t border-hud-border px-4 py-4 text-center text-xs text-hud-muted">
        CENTRAL FLEX © 2026 · Conexão protegida e monitorada pelo ADM
      </footer>
    </>
  );
}
