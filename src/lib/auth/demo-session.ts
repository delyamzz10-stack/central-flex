import type { UserProfile, UserRole } from "@/types/domain";

export const DEMO_ROLE_COOKIE = "cf_demo_role";

const DEMO_USERS: Record<UserRole, UserProfile> = {
  comprador: {
    id: "demo-buyer-001",
    nome: "Carlos Mendes",
    email: "carlos.mendes@gmail.com",
    telefone: "+1 (407) 555-0194",
    papel: "comprador",
    criadoEm: "2026-12-13T12:00:00.000Z",
  },
  admin: {
    id: "demo-admin-001",
    nome: "Administrador Demo",
    email: "admin.demo@gmail.com",
    telefone: "+1 (305) 555-0100",
    papel: "admin",
    criadoEm: "2026-12-13T12:00:00.000Z",
  },
};

export function parseDemoRole(raw: string | undefined): UserRole | null {
  if (raw === "comprador" || raw === "admin") {
    return raw;
  }
  return null;
}

export function getDemoUser(role: UserRole): UserProfile {
  return DEMO_USERS[role];
}
