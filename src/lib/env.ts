export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function isDemoMode(): boolean {
  return !isSupabaseConfigured();
}

export function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

export function getZellePublicInfo() {
  return {
    recipientName: process.env.NEXT_PUBLIC_ZELLE_RECIPIENT_NAME?.trim() || "",
    recipientContact:
      process.env.NEXT_PUBLIC_ZELLE_RECIPIENT_CONTACT?.trim() || "",
  };
}
