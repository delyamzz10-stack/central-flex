import { requireUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/layout/AppHeader";
import {
  CheckoutReturnView,
  type ReturnVisualState,
} from "@/components/checkout/CheckoutReturnView";

interface CheckoutReturnPageProps {
  searchParams: Promise<{
    orderId?: string;
    canceled?: string;
    demo?: string;
    total?: string;
  }>;
}

export default async function CheckoutReturnPage({
  searchParams,
}: CheckoutReturnPageProps) {
  const { user, demoMode } = await requireUser();
  const params = await searchParams;
  const orderId = params.orderId ?? "";
  const isCanceled = params.canceled === "1";

  let state: ReturnVisualState = isCanceled ? "canceled" : "pending_webhook";
  let totalCentavos: number | null = null;

  if (demoMode && params.demo === "1" && !isCanceled) {
    state = "paid";
    const parsed = Number(params.total);
    totalCentavos = Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  } else if (!demoMode && orderId) {
    // Pilar 3: esta pagina SOMENTE LE o status oficial gravado pelo Webhook no banco.
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: order } = await supabase
        .from("orders")
        .select("status, total_centavos")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (order) {
        totalCentavos = order.total_centavos;
        if (order.status === "pago" || order.status === "entregue") {
          state = "paid";
        } else if (order.status === "cancelado") {
          state = "canceled";
        } else {
          state = isCanceled ? "canceled" : "pending_webhook";
        }
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} demoMode={demoMode} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12">
        <CheckoutReturnView
          orderId={orderId}
          state={state}
          totalCentavos={totalCentavos}
        />
      </main>
    </div>
  );
}
