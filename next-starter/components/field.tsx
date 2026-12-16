"use client";

import { Icon } from "./icon";

export function Field({
  label,
  value,
  onChange,
  placeholder,
  error,
  hint,
  prefix,
  maxLength,
  inputMode = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  error?: string;
  hint?: string;
  prefix?: string;
  maxLength?: number;
  inputMode?: "text" | "numeric";
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[.1em] text-white/70">
        {label}
        {hint && (
          <span title={hint} className="cursor-help text-muted">
            <Icon name="help" size={14} />
          </span>
        )}
      </span>
      <span
        className={`flex h-14 items-center rounded-2xl border bg-panel px-4 transition focus-within:border-lime/50 ${
          error ? "border-red-400/60" : "border-line"
        }`}
      >
        {prefix && (
          <span className="mr-3 border-r border-line pr-3 text-sm text-white">{prefix}</span>
        )}
        <input
          className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/20"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          inputMode={inputMode}
        />
        {value && !error && (
          <span className="text-lime">
            <Icon name="check" size={17} />
          </span>
        )}
      </span>
      {error && <span className="mt-1.5 block text-[11px] text-red-300">{error}</span>}
    </label>
  );
}