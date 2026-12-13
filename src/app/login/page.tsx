import { isDemoMode } from "@/lib/env";
import { LoginForm } from "@/components/auth/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialError =
    params.error === "auth_callback"
      ? "Não foi possível concluir a autenticação. Tente novamente."
      : "";

  return <LoginForm demoMode={isDemoMode()} initialError={initialError} />;
}
