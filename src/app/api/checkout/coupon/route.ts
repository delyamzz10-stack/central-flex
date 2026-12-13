import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { lookupActiveCoupon, normalizeCouponCode } from "@/lib/checkout/pricing";

export async function POST(request: Request) {
  const { user } = await getCurrentSession();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const code = normalizeCouponCode(body?.code);

    if (code.length < 3) {
      return NextResponse.json(
        { valid: false, error: "Informe um código de cupom válido." },
        { status: 400 }
      );
    }

    const coupon = await lookupActiveCoupon(code);
    if (!coupon) {
      return NextResponse.json(
        { valid: false, error: "Cupom inválido ou inativo." },
        { status: 404 }
      );
    }

    return NextResponse.json({ valid: true, coupon });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Não foi possível validar o cupom." },
      { status: 500 }
    );
  }
}
