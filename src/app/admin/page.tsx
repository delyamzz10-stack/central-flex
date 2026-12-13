import { requireAdmin } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/AppHeader";
import { ShieldCheck } from "lucide-react";

export default async function AdminPage() {
  const { user, demoMode } = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} demoMode={demoMode} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-10">
        <div className="hud-card-gold mx-auto w-full max-w-2xl p-8">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-hud-gold/40 bg-hud-gold/10 text-hud-gold">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-hud-gold uppercase">
            ÁREA RESTRITA · ADMIN
          </p>
          <h1 className="mt-1 text-2xl font-bold text-hud-text">
            Acesso administrativo validado
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-hud-muted">
            Sessão ativa como <strong className="text-hud-text">{user.nome}</strong>{" "}
            (<span className="font-mono">{user.email}</span>). O painel completo de
            estoque, importação CSV, aprovação Zelle e entregas entra na Etapa 5.
          </p>
        </div>
      </main>
    </div>
  );
}
