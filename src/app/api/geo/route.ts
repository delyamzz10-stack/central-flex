import { NextResponse } from "next/server";
import { detectCountryFromRequest } from "@/lib/geo/ip-country";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await detectCountryFromRequest(request.headers);

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
