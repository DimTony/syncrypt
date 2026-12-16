import Link from "next/link";
import type { ComponentProps } from "react";
import { site } from "@/lib/site";
import { Icon } from "./icon";

const variants = {
  primary:
    "bg-lime text-ink shadow-[0_10px_30px_rgba(201,255,90,.13)] hover:bg-[#D8FF82]",
  secondary: "border border-line bg-panel text-white hover:border-white/20",
  ghost: "text-muted hover:text-white",
};
type Variant = keyof typeof variants;

const buttonClass = (variant: Variant) =>
  `flex h-13 w-full items-center justify-center gap-2 rounded-2xl px-5 text-[14px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]}`;

export function Button({
  variant = "primary",
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "className"> & { variant?: Variant }) {
  return <button type={type} className={buttonClass(variant)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  ...props
}: Omit<ComponentProps<typeof Link>, "className"> & { variant?: Variant }) {
  return <Link className={buttonClass(variant)} {...props} />;
}

export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative grid h-8 w-8 place-items-center rounded-[10px] bg-lime text-ink shadow-[0_0_24px_rgba(201,255,90,.2)]">
        <Icon name="shield" size={18} />
        <span className="absolute h-1.5 w-1.5 rounded-full bg-ink" />
      </span>
      <span className="text-[19px] font-semibold tracking-[-0.04em] text-white">
        {site.name}
      </span>
    </div>
  );
}

export function Eyebrow({ n, text }: { n: string; text: string }) {
  return (
    <div className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.18em] text-lime">
      <span>{n}</span>
      <span className="h-px w-6 bg-lime/50" />
      {text}
    </div>
  );
}

const TOTAL_STEPS = 4;
const backClass =
  "grid h-10 w-10 place-items-center rounded-xl border border-line bg-panel text-white";

export function FlowHeader({
  title,
  subtitle,
  step,
  backHref,
  back,
}: {
  title: string;
  subtitle: string;
  step?: number;
  backHref?: string;
  back?: () => void;
}) {
  return (
    <div className="px-5 pb-6 pt-3">
      <div className="mb-8 flex items-center justify-between">
        {backHref ? (
          <Link href={backHref} aria-label="Go back" className={backClass}>
            <Icon name="back" />
          </Link>
        ) : back ? (
          <button
            type="button"
            onClick={back}
            aria-label="Go back"
            className={backClass}
          >
            <Icon name="back" />
          </button>
        ) : (
          <div className="w-10" />
        )}
        {step && (
          <span className="text-[10px] font-semibold uppercase tracking-[.15em] text-muted">
            Step {step} of {TOTAL_STEPS}
          </span>
        )}
        <div className="w-10" />
      </div>
      {step && (
        <div className="mb-7 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded-full ${i < step ? "bg-lime" : "bg-white/10"}`}
            />
          ))}
        </div>
      )}
      <h1 className="text-[32px] font-medium leading-[1.05] tracking-[-.04em] text-white">
        {title}
      </h1>
      <p className="mt-3 max-w-[370px] text-[13px] leading-5 text-muted">
        {subtitle}
      </p>
    </div>
  );
}

export function Field({
  label,
  error,
  id,
  ...input
}: Omit<ComponentProps<"input">, "className" | "id"> & {
  id: string;
  label: string;
  error?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-[11px] font-medium uppercase tracking-[.1em] text-white/70"
      >
        {label}
      </label>
      <div
        className={`flex h-14 items-center rounded-2xl border bg-panel px-4 transition focus-within:border-lime/50 ${error ? "border-red-400/60" : "border-line"}`}
      >
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/20"
          {...input}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[11px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
