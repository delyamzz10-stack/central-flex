import { isDemoMode } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { Coupon } from "@/types/domain";

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_RECEIPT_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const DEMO_COUPONS: Record<string, Coupon> = {
  BEMVINDO10: {
    codigo: "BEMVINDO10",
    tipo: "fixo",
    valor: 1000, // $10.00 em centavos
    ativo: true,
  },
  VIP15: {
    codigo: "VIP15",
    tipo: "percentual",
    valor: 15,
    ativo: true,
  },
};

export interface PricingSummary {
  subtotalCentavos: number;
  descontoCentavos: number;
  totalCentavos: number;
}

export function normalizeCouponCode(raw?: string | null): string {
  return (raw ?? "").trim().toUpperCase();
}

export function calculatePricing(
  unitPricesCentavos: number[],
  coupon: Coupon | null
): PricingSummary {
  const subtotalCentavos = unitPricesCentavos.reduce(
    (sum, price) => sum + Math.max(0, Math.round(price)),
    0
  );

  if (!coupon || !coupon.ativo) {
    return {
      subtotalCentavos,
      descontoCentavos: 0,
      totalCentavos: subtotalCentavos,
    };
  }

  const rawDiscount =
    coupon.tipo === "percentual"
      ? Math.round((subtotalCentavos * coupon.valor) / 100)
      : coupon.valor;

  const descontoCentavos = Math.min(subtotalCentavos, Math.max(0, rawDiscount));
  const totalCentavos = Math.max(0, subtotalCentavos - descontoCentavos);

  return { subtotalCentavos, descontoCentavos, totalCentavos };
}

export async function lookupActiveCoupon(
  rawCode?: string | null
): Promise<Coupon | null> {
  const code = normalizeCouponCode(rawCode);
  if (code.length < 3) {
    return null;
  }

  if (isDemoMode()) {
    return DEMO_COUPONS[code] ?? null;
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return null;
  }

  const { data } = await admin
    .from("coupons")
    .select("codigo, tipo, valor, ativo")
    .eq("codigo", code)
    .eq("ativo", true)
    .maybeSingle();

  if (!data) {
    return null;
  }

  return {
    codigo: data.codigo,
    tipo: data.tipo === "percentual" ? "percentual" : "fixo",
    valor: data.valor,
    ativo: Boolean(data.ativo),
  };
}

export function validateReceiptFile(file: File | null): {
  valid: boolean;
  error?: string;
  extension?: string;
} {
  if (!file || file.size === 0) {
    return { valid: false, error: "Anexe o comprovante de pagamento Zelle." };
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    return {
      valid: false,
      error: "O comprovante deve ter no máximo 5 MB.",
    };
  }
  if (!ALLOWED_RECEIPT_MIME.has(file.type)) {
    return {
      valid: false,
      error: "Formato não suportado. Envie JPG, PNG, WEBP ou PDF.",
    };
  }

  const extMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "application/pdf": "pdf",
  };
  return { valid: true, extension: extMap[file.type] ?? "bin" };
}
