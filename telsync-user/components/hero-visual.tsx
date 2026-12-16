import { Icon } from "./icon";

function Phone({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <div
      className={`absolute top-8 h-[178px] w-[92px] rounded-[25px] border border-white/10 bg-[#121C23] p-2.5 shadow-2xl ${left ? "left-[7%] -rotate-6" : "right-[7%] rotate-6"}`}
    >
      <div className="h-full rounded-[18px] border border-white/[.06] bg-[#091116] p-2">
        <div className="mx-auto mb-5 h-1 w-7 rounded-full bg-white/20" />
        <div className={`h-6 w-10 rounded-lg bg-lime/70 ${left ? "ml-auto" : ""}`} />
        <div className={`mt-2 h-6 w-12 rounded-lg bg-white/10 ${left ? "" : "ml-auto"}`} />
      </div>
    </div>
  );
}

/** Decorative only. Swap for a real product screenshot when you have one. */
export function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[252px] w-full max-w-[360px] overflow-hidden"
    >
      <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/10 blur-3xl" />
      <Phone side="left" />
      <Phone side="right" />
      <svg className="absolute left-[28%] top-[121px] w-[44%] text-lime" viewBox="0 0 140 20">
        <path d="M2 10h136" stroke="currentColor" strokeOpacity=".55" strokeDasharray="3 5" />
        <circle cx="18" cy="10" r="2" fill="currentColor" />
        <circle cx="122" cy="10" r="2" fill="currentColor" />
      </svg>
      <div className="absolute left-1/2 top-[102px] grid h-12 w-12 -translate-x-1/2 place-items-center rounded-2xl border border-lime/30 bg-ink text-lime shadow-[0_0_32px_rgba(201,255,90,.28)]">
        <Icon name="lock" size={22} />
      </div>
    </div>
  );
}
