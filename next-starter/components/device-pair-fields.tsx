"use client";

import type { Pair } from "@/lib/types";
import { Icon } from "./icon";
import { Field } from "./field";

export function DevicePairFields({
  n,
  pair,
  setPair,
  errors = {},
}: {
  n: number;
  pair: Pair;
  setPair: (p: Pair) => void;
  errors?: Record<string, string>;
}) {
  const digits = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);
  return (
    <div className="rounded-[22px] border border-line bg-panel/70 p-4">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime/10 text-lime">
            <Icon name="device" size={16} />
          </span>
          <span className="text-sm font-medium text-white">Device {n}</span>
        </div>
        <span className="text-[10px] uppercase tracking-[.14em] text-muted">
          Pair {n === 1 ? "A" : "B"}
        </span>
      </div>
      <div className="space-y-4">
        <Field
          label="US phone number"
          value={pair.phone}
          onChange={(v) => setPair({ ...pair, phone: digits(v, 10) })}
          placeholder="(555) 000-0000"
          prefix="+1"
          maxLength={10}
          inputMode="numeric"
          error={errors[`phone${n}`]}
        />
        <Field
          label="Device IMEI"
          value={pair.imei}
          onChange={(v) => setPair({ ...pair, imei: digits(v, 15) })}
          placeholder="15-digit number"
          maxLength={15}
          inputMode="numeric"
          hint="Dial *#06# on the device to locate its IMEI."
          error={errors[`imei${n}`]}
        />
      </div>
    </div>
  );
}