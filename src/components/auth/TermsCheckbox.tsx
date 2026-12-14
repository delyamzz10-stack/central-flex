"use client";

interface TermsCheckboxProps {
  checked: boolean;
  prefixText: string;
  linkText: string;
  onChange: (checked: boolean) => void;
  onOpenTerms: () => void;
}

export function TermsCheckbox({
  checked,
  prefixText,
  linkText,
  onChange,
  onOpenTerms,
}: TermsCheckboxProps) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-hud-text/90 select-none">
      <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          required
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-hud-gold/60 ${
            checked
              ? "animate-check-pop border-hud-gold bg-hud-gold text-[#04201c] shadow-[0_0_10px_rgba(45,212,191,0.4)]"
              : "border-hud-border bg-hud-bg hover:border-hud-gold/60"
          }`}
        >
          {checked && (
            <svg
              className="h-3 w-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline className="animate-check-draw" points="20 6 9 17 4 12" />
            </svg>
          )}
        </span>
      </span>

      <span className="leading-relaxed">
        {prefixText}{" "}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onOpenTerms();
          }}
          className="cursor-pointer font-semibold text-hud-gold decoration-hud-gold underline-offset-2 transition hover:underline"
        >
          {linkText}
        </button>
      </span>
    </label>
  );
}
