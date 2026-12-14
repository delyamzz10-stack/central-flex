"use client";

import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  demoMode: boolean;
  children: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  icon,
  demoMode,
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader demoMode={demoMode} />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <p className="mb-3 text-[11px] font-bold tracking-[0.16em] text-hud-gold uppercase">
          {eyebrow}
        </p>

        <div className="hud-card-gold p-6 sm:p-8">
          <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg border border-hud-gold/40 bg-hud-gold/10 text-hud-gold">
            {icon}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-hud-text">
            {title}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-hud-muted">
            {subtitle}
          </p>

          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
