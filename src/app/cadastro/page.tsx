import { headers } from "next/headers";
import { isDemoMode } from "@/lib/env";
import { readCountryFromHeaders } from "@/lib/geo/ip-country";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default async function CadastroPage() {
  const reqHeaders = await headers();
  const initialCountryIso = readCountryFromHeaders(reqHeaders);

  return (
    <RegisterForm
      demoMode={isDemoMode()}
      initialCountryIso={initialCountryIso}
    />
  );
}
