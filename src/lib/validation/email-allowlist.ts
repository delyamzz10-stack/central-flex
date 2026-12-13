export const ALLOWED_EMAIL_DOMAINS = [
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "yahoo.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
] as const;

export type AllowedEmailDomain = (typeof ALLOWED_EMAIL_DOMAINS)[number];

export interface EmailAllowlistResult {
  valid: boolean;
  normalizedEmail: string;
  domain: string;
  reason?: "invalid_format" | "domain_not_allowed";
}

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAllowedEmail(rawEmail: string): EmailAllowlistResult {
  const normalizedEmail = rawEmail.trim().toLowerCase();
  if (!BASIC_EMAIL_REGEX.test(normalizedEmail)) {
    return {
      valid: false,
      normalizedEmail,
      domain: "",
      reason: "invalid_format",
    };
  }

  const parts = normalizedEmail.split("@");
  const domain = parts[parts.length - 1] ?? "";
  const allowed = (ALLOWED_EMAIL_DOMAINS as readonly string[]).includes(domain);

  if (!allowed) {
    return {
      valid: false,
      normalizedEmail,
      domain,
      reason: "domain_not_allowed",
    };
  }

  return {
    valid: true,
    normalizedEmail,
    domain,
  };
}
