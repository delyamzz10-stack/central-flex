"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface AuthFieldProps {
  label: string;
  icon: ReactNode;
  type?: "text" | "email" | "password" | "tel";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  invalid?: boolean;
  helperText?: string;
  helperTone?: "gold" | "danger" | "muted";
  rightSlot?: ReactNode;
}

export function AuthField({
  label,
  icon,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  minLength,
  autoComplete,
  invalid = false,
  helperText,
  helperTone = "muted",
  rightSlot,
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (visible ? "text" : "password") : type;

  const helperClass =
    helperTone === "danger"
      ? "text-hud-danger"
      : helperTone === "gold"
        ? "text-hud-gold-soft"
        : "text-hud-muted";

  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
        {label}
      </label>
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-hud-muted">
          {icon}
        </span>
        <input
          type={resolvedType}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-md border bg-hud-bg py-2.5 pl-10 text-xs text-hud-text outline-none transition ${
            isPassword ? "pr-10" : "pr-3"
          } ${
            invalid
              ? "border-hud-danger focus:border-hud-danger"
              : "border-hud-border focus:border-hud-gold"
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label="Mostrar ou ocultar senha"
            className="absolute right-3 cursor-pointer text-hud-muted transition hover:text-hud-text"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
      {helperText && (
        <p className={`mt-1.5 text-[11px] leading-relaxed ${helperClass}`}>
          {helperText}
        </p>
      )}
      {rightSlot}
    </div>
  );
}
