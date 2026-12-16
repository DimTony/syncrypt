"use client";

import type { Pair } from "@/lib/types";
import { Icon } from "./icon";
import { Field } from "./field";
import { formatMoney } from "@/lib/site";

export function DeviceCard({
  name,
  model,
  price,
  tag,
}: {
  name: string;
  model: string;
  price: number;
  tag: string;
}) {
  return (
    <div className="rounded-[22px] border border-line bg-panel p-4">
      <div className="flex items-start gap-4">
        <div className="grid h-16 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-ink text-white/50">
          <Icon name="device" size={27} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[.12em] text-lime">{tag}</span>
            <span className="rounded-full bg-lime/10 px-2 py-1 text-[9px] font-medium text-lime">
              Compatible
            </span>
          </div>
          <h3 className="mt-2 text-[16px] font-medium text-white">{name}</h3>
          <p className="text-xs text-muted">{model}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
        <span>One-time encryption</span>
        <span className="text-base font-medium text-white">${formatMoney(price)}</span>
      </div>
    </div>
  );
}