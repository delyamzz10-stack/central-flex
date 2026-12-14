"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import type { CityGroup, Coupon, PaymentMethod } from "@/types/domain";
import { CheckoutStepConfirmation } from "./CheckoutStepConfirmation";
import { CheckoutStepPayment } from "./CheckoutStepPayment";
import {
  CheckoutStepSummary,
  type QtyGender,
  type SelectionMode,
} from "./CheckoutStepSummary";

interface CheckoutModalProps {
  city: CityGroup | null;
  zelleRecipientName: string;
  zelleRecipientContact: string;
  onClose: () => void;
}

export function CheckoutModal({
  city,
  zelleRecipientName,
  zelleRecipientContact,
  onClose,
}: CheckoutModalProps) {
  const { t } = useLocale();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<SelectionMode>("name");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [qtyGender, setQtyGender] = useState<QtyGender>("misto");
  const [qtyCount, setQtyCount] = useState(1);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("stripe");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    totalCentavos: number;
  } | null>(null);

  useEffect(() => {
    if (!city) return;
    setStep(1);
    setMode("name");
    setSelectedIds(city.itens[0] ? [city.itens[0].id] : []);
    setQtyGender("misto");
    setQtyCount(1);
    setCoupon(null);
    setMethod("stripe");
    setReceiptFile(null);
    setError("");
    setConfirmedOrder(null);
  }, [city]);

  const selectedItems = useMemo(() => {
    if (!city) return [];
    if (mode === "name") {
      return city.itens.filter((i) => selectedIds.includes(i.id));
    }
    const pool =
      qtyGender === "misto"
        ? city.itens
        : city.itens.filter((i) => i.genero === qtyGender);
    return pool.slice(0, Math.max(1, Math.min(20, qtyCount)));
  }, [city, mode, selectedIds, qtyGender, qtyCount]);

  const pricing = useMemo(() => {
    const subtotalCentavos = selectedItems.reduce(
      (sum, item) => sum + item.precoCentavos,
      0
    );
    if (!coupon) {
      return { subtotalCentavos, descontoCentavos: 0, totalCentavos: subtotalCentavos };
    }
    const raw =
      coupon.tipo === "percentual"
        ? Math.round((subtotalCentavos * coupon.valor) / 100)
        : coupon.valor;
    const descontoCentavos = Math.min(subtotalCentavos, Math.max(0, raw));
    return {
      subtotalCentavos,
      descontoCentavos,
      totalCentavos: Math.max(0, subtotalCentavos - descontoCentavos),
    };
  }, [selectedItems, coupon]);

  if (!city) return null;

  function toggleId(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 20)
    );
  }

  async function handleApplyCoupon(code: string): Promise<string | null> {
    try {
      const res = await fetch("/api/checkout/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        return data.error || t.common.error;
      }
      setCoupon(data.coupon as Coupon);
      return null;
    } catch {
      return t.common.error;
    }
  }

  async function handleSubmitPayment() {
    setError("");
    setSubmitting(true);
    const itemIds = selectedItems.map((i) => i.id);

    try {
      if (method === "stripe") {
        const res = await fetch("/api/checkout/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemIds,
            couponCode: coupon?.codigo ?? null,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.checkoutUrl) {
          setError(data.error || t.common.error);
          setSubmitting(false);
          return;
        }
        if (data.checkoutUrl.startsWith("/")) {
          onClose();
          router.push(data.checkoutUrl);
          return;
        }
        window.location.href = data.checkoutUrl;
        return;
      }

      if (!receiptFile) {
        setError("Anexe o comprovante Zelle para continuar.");
        setSubmitting(false);
        return;
      }

      const formData = new FormData();
      formData.append("itemIds", JSON.stringify(itemIds));
      if (coupon?.codigo) formData.append("couponCode", coupon.codigo);
      formData.append("receipt", receiptFile);

      const res = await fetch("/api/checkout/zelle", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        setSubmitting(false);
        return;
      }

      setConfirmedOrder({
        orderId: data.orderId,
        totalCentavos: data.totalCentavos ?? pricing.totalCentavos,
      });
      setStep(3);
      setSubmitting(false);
    } catch {
      setError(t.common.error);
      setSubmitting(false);
    }
  }

  const stepClass = (n: number) =>
    step === n
      ? "bg-hud-gold text-[#04201c]"
      : step > n
        ? "bg-hud-green/15 text-hud-green"
        : "border border-hud-border bg-hud-surface-2 text-hud-muted";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="hud-card-gold max-h-[92vh] w-full max-w-xl overflow-y-auto p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${stepClass(1)}`}>
              {t.checkout.stepSummary}
            </span>
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${stepClass(2)}`}>
              {t.checkout.stepPayment}
            </span>
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${stepClass(3)}`}>
              {t.checkout.stepDone}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 p-1.5 text-hud-muted hover:text-hud-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3 border-b border-hud-border pb-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-hud-border bg-hud-surface-2 font-mono text-xs font-extrabold text-hud-gold">
            {city.sigla}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-hud-text">
              {city.cidade}
            </h2>
            <p className="text-xs text-hud-muted">
              {city.estado} ·{" "}
              <span className="font-mono text-hud-gold-soft">Zip: {city.zip}</span>
            </p>
          </div>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-hud-gold/10 px-2.5 py-1 text-[11px] font-semibold text-hud-gold">
            <Clock className="h-3.5 w-3.5" />
            {t.checkout.reservationBadge}
          </span>
        </div>

        {step === 1 && (
          <CheckoutStepSummary
            city={city}
            mode={mode}
            selectedIds={selectedIds}
            qtyGender={qtyGender}
            qtyCount={qtyCount}
            selectedItems={selectedItems}
            coupon={coupon}
            subtotalCentavos={pricing.subtotalCentavos}
            descontoCentavos={pricing.descontoCentavos}
            totalCentavos={pricing.totalCentavos}
            onModeChange={setMode}
            onToggleId={toggleId}
            onQtyGenderChange={(g) => {
              setQtyGender(g);
              setQtyCount(1);
            }}
            onQtyCountChange={setQtyCount}
            onApplyCoupon={handleApplyCoupon}
            onClearCoupon={() => setCoupon(null)}
            onContinue={() => {
              setError("");
              setStep(2);
            }}
          />
        )}

        {step === 2 && (
          <CheckoutStepPayment
            selectedItems={selectedItems}
            totalCentavos={pricing.totalCentavos}
            method={method}
            receiptFile={receiptFile}
            zelleRecipientName={zelleRecipientName}
            zelleRecipientContact={zelleRecipientContact}
            submitting={submitting}
            error={error}
            onMethodChange={setMethod}
            onReceiptChange={setReceiptFile}
            onBack={() => setStep(1)}
            onSubmit={handleSubmitPayment}
          />
        )}

        {step === 3 && confirmedOrder && (
          <CheckoutStepConfirmation
            orderId={confirmedOrder.orderId}
            method={method}
            totalCentavos={confirmedOrder.totalCentavos}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
}
