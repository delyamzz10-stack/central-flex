import { isDemoMode } from "@/lib/env";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function EsqueciSenhaPage() {
  return <ForgotPasswordForm demoMode={isDemoMode()} />;
}
