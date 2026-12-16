"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Button, FlowHeader } from "@/components/ui";
import { formatMoney, plans } from "@/lib/site";
import { useOrder } from "../order-context";
import { DevicePairFields } from "@/components/device-pair-fields";
import { Pair } from "@/lib/types";

export default function DevicesPage() {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pairs, setPairs] = useState<[Pair, Pair]>([
    { phone: "", imei: "" },
    { phone: "", imei: "" },
  ]);
  const router = useRouter();
  const { order, update } = useOrder();

  // A refresh clears the form, so send the visitor back to step 1.
  useEffect(() => {
    if (!order.email) router.replace("/start");
  }, [order.email, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    const next: Record<string, string> = {};

    pairs.forEach((p, i) => {
      if (p.phone.length !== 10)
        next[`phone${i + 1}`] = "Enter a valid 10-digit US number.";

      if (p.imei.length !== 15)
        next[`imei${i + 1}`] = "IMEI must contain exactly 15 digits.";
    });

    if (pairs[0].phone === pairs[1].phone)
      next.phone2 = "Use a different phone number.";

    setErrors(next);

    if (Object.keys(next).length) return;

    try {
      setLoading(true);

      const response = await fetch("/api/devices/identify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pairs }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      update({
        pairs,
        devices: result.devices,
        total: result.total,
        currency: result.currency,
      });

      router.push("/start/identify");
    } catch (error) {
      console.error(error);
      // Display error using your toaster.
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FlowHeader
        title="Connect two devices"
        subtitle="Enter the two phone numbers and their device identifiers. We never ask for names or accounts."
        step={2}
        back={() => router.replace("/start")}
      />
      <form onSubmit={submit} className="space-y-3 px-5 pb-10">
        <DevicePairFields
          n={1}
          pair={pairs[0]}
          setPair={(p) => setPairs([p, pairs[1]])}
          errors={errors}
        />
        <div className="relative flex h-5 justify-center">
          <span className="absolute h-5 w-px bg-line" />
          <span className="z-10 grid h-5 w-5 place-items-center rounded-full border border-line bg-ink text-muted">
            <Icon name="plus" size={10} />
          </span>
        </div>
        <DevicePairFields
          n={2}
          pair={pairs[1]}
          setPair={(p) => setPairs([pairs[0], p])}
          errors={errors}
        />
        <div className="rounded-2xl border border-lime/10 bg-lime/[.04] p-3 text-[11px] leading-4 text-muted">
          <span className="mr-2 inline-block align-middle text-lime">
            <Icon name="shield" size={14} />
          </span>
          Device data is encrypted in transit and removed after activation.
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Identifying..." : "Identify Devices"}
          {!loading && <Icon name="arrow" />}
        </Button>
      </form>
    </>
  );
}
