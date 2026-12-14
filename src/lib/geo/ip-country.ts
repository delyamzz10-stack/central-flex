import {
  DEFAULT_COUNTRY_ISO,
  getCountryByIso,
  normalizeCountryIso,
} from "@/lib/phone/country-codes";

export interface GeoDetectionResult {
  countryIso: string;
  dialCode: string;
  detected: boolean;
  source: "header" | "ip" | "fallback";
}

const COUNTRY_HEADER_CANDIDATES = [
  "cf-ipcountry",
  "x-vercel-ip-country",
  "cloudfront-viewer-country",
  "x-country-code",
] as const;

const IPV4_REGEX =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const IPV6_REGEX = /^[0-9a-fA-F:]+$/;

type HeaderReader = Pick<Headers, "get">;

export function readCountryFromHeaders(headers: HeaderReader): string | null {
  for (const name of COUNTRY_HEADER_CANDIDATES) {
    const raw = headers.get(name);
    if (!raw) continue;
    const upper = raw.trim().toUpperCase();
    // Cloudflare usa XX (desconhecido) e T1 (Tor).
    if (upper === "XX" || upper === "T1") continue;
    const iso = normalizeCountryIso(upper);
    if (iso) return iso;
  }
  return null;
}

function sanitizeIp(raw: string): string | null {
  let value = raw.trim();
  if (!value) return null;

  if (value.startsWith("[")) {
    const closing = value.indexOf("]");
    if (closing > 1) {
      value = value.slice(1, closing);
    }
  } else if (value.includes(".") && value.includes(":")) {
    // IPv4 com porta (ex.: 203.0.113.10:54321) ou IPv4-mapped IPv6 (::ffff:203.0.113.10)
    if (value.toLowerCase().startsWith("::ffff:")) {
      value = value.slice(7);
    } else {
      value = value.split(":")[0] ?? value;
    }
  }

  if (IPV4_REGEX.test(value)) return value;
  if (value.includes(":") && value.length <= 45 && IPV6_REGEX.test(value)) {
    return value;
  }
  return null;
}

export function extractClientIp(headers: HeaderReader): string | null {
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp) {
    const clean = sanitizeIp(cfIp);
    if (clean) return clean;
  }

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    for (const part of forwarded.split(",")) {
      const clean = sanitizeIp(part);
      if (clean && !isPrivateOrLoopbackIp(clean)) {
        return clean;
      }
    }
    const first = sanitizeIp(forwarded.split(",")[0] ?? "");
    if (first) return first;
  }

  const realIp = headers.get("x-real-ip");
  if (realIp) {
    const clean = sanitizeIp(realIp);
    if (clean) return clean;
  }

  return null;
}

export function isPrivateOrLoopbackIp(ip: string): boolean {
  if (IPV4_REGEX.test(ip)) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }

  const lower = ip.toLowerCase();
  if (lower === "::1" || lower === "::") return true;
  if (lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80:")) {
    return true;
  }
  return false;
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 2500
): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    return data && typeof data === "object"
      ? (data as Record<string, unknown>)
      : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupCountryByIp(ip: string | null): Promise<string | null> {
  const suffix = ip ? encodeURIComponent(ip) : "";

  const primary = await fetchJsonWithTimeout(
    `https://api.country.is/${suffix}`
  );
  const primaryIso = normalizeCountryIso(
    typeof primary?.country === "string" ? primary.country : null
  );
  if (primaryIso) return primaryIso;

  const secondary = await fetchJsonWithTimeout(`https://ipwho.is/${suffix}`);
  if (secondary && secondary.success !== false) {
    const secondaryIso = normalizeCountryIso(
      typeof secondary.country_code === "string" ? secondary.country_code : null
    );
    if (secondaryIso) return secondaryIso;
  }

  return null;
}

export async function detectCountryFromRequest(
  headers: HeaderReader
): Promise<GeoDetectionResult> {
  const headerIso = readCountryFromHeaders(headers);
  if (headerIso) {
    const entry = getCountryByIso(headerIso);
    return {
      countryIso: entry.iso,
      dialCode: entry.dialCode,
      detected: true,
      source: "header",
    };
  }

  const ip = extractClientIp(headers);
  const isPublicIp = Boolean(ip && !isPrivateOrLoopbackIp(ip));

  if (isPublicIp) {
    const ipIso = await lookupCountryByIp(ip);
    if (ipIso) {
      const entry = getCountryByIso(ipIso);
      return {
        countryIso: entry.iso,
        dialCode: entry.dialCode,
        detected: true,
        source: "ip",
      };
    }
  } else if (process.env.NODE_ENV !== "production") {
    // Em localhost (127.0.0.1 / ::1), o IP de saida da maquina e o IP publico do usuario.
    const localIso = await lookupCountryByIp(null);
    if (localIso) {
      const entry = getCountryByIso(localIso);
      return {
        countryIso: entry.iso,
        dialCode: entry.dialCode,
        detected: true,
        source: "ip",
      };
    }
  }

  const fallback = getCountryByIso(DEFAULT_COUNTRY_ISO);
  return {
    countryIso: fallback.iso,
    dialCode: fallback.dialCode,
    detected: false,
    source: "fallback",
  };
}
