"use client";

import { useState } from "react";
import { Check, FileText, ShieldCheck, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { LEGAL_CONTENT } from "@/lib/legal/terms-content";

interface LegalTermsModalProps {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
}

export function LegalTermsModal({
  open,
  onClose,
  onAccept,
}: LegalTermsModalProps) {
  const { locale } = useLocale();
  const [activeTab, setActiveTab] = useState<"terms" | "privacy">("terms");

  if (!open) return null;

  const doc = LEGAL_CONTENT[locale] ?? LEGAL_CONTENT.pt;
  const sections = activeTab === "terms" ? doc.terms : doc.privacy;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={doc.modalTitle}
    >
      <div className="hud-card-gold flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-hud-border px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-hud-text">
              {doc.modalTitle}
            </h2>
            <p className="mt-0.5 text-[11px] text-hud-muted">
              {doc.updatedLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={doc.closeButton}
            className="cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 p-1.5 text-hud-muted transition hover:border-hud-gold/60 hover:text-hud-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-hud-border px-6 py-3">
          <button
            type="button"
            onClick={() => setActiveTab("terms")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition ${
              activeTab === "terms"
                ? "border-hud-gold bg-hud-gold/10 text-hud-gold"
                : "border-hud-border bg-hud-surface-2 text-hud-muted hover:text-hud-text"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{doc.tabTerms}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("privacy")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition ${
              activeTab === "privacy"
                ? "border-hud-gold bg-hud-gold/10 text-hud-gold"
                : "border-hud-border bg-hud-surface-2 text-hud-muted hover:text-hud-text"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{doc.tabPrivacy}</span>
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-md border border-hud-border bg-hud-surface-2 p-4"
            >
              <h3 className="text-xs font-bold text-hud-gold">
                {section.heading}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-hud-text/90">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-hud-border px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2 text-xs font-semibold text-hud-muted hover:text-hud-text"
          >
            {doc.closeButton}
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept();
              onClose();
            }}
            className="btn-gold inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{doc.acceptButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
