import { isDemoMode } from "@/lib/env";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function CadastroPage() {
  return <RegisterForm demoMode={isDemoMode()} />;
}
