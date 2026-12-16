"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Icon, IconName } from "@/components/icon";
import { Button, FlowHeader } from "@/components/ui";
import { formatMoney, plans } from "@/lib/site";
import { useOrder } from "../order-context";

export default function OptionsPage() {
  const router = useRouter();
  const { order, update } = useOrder();

  // A refresh clears the form, so send the visitor back to step 1.
  useEffect(() => {
    if (!order.email) router.replace("/start");
  }, [order.email, router]);

  const options = [
    {
      type: "cards" as const,
      title: "Physical Encryption Cards",
      desc: "Upload supported prepaid card details",
      icon: "upload" as IconName,
      note: "Multiple cards accepted",
    },
    {
      type: "credit" as const,
      title: "Debit or Credit Card",
      desc: "Secure checkout via protected gateway",
      icon: "card" as IconName,
      note: "Visa · Mastercard · Amex",
    },
  ];

  return (
    <>
      <FlowHeader
        title="How would you like to pay?"
        subtitle="Choose a secure payment method for your one-time encryption setup."
        step={4}
        backHref="/start/identify"
      />
     <div className="space-y-3 px-5 pb-10">
        {options.map((o) => (
          <button
            key={o.type}
            onClick={() => {
              update({ method: o.type });
              router.push(o.type === "cards" ? "upload" : "checkout");
            }}
            className="group w-full rounded-[22px] border border-line bg-panel p-5 text-left transition hover:border-lime/40"
          >
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lime/10 text-lime">
                <Icon name={o.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium text-white">{o.title}</span>
                <span className="mt-1 block text-xs text-muted">{o.desc}</span>
              </span>
              <span className="text-muted group-hover:text-lime">
                <Icon name="chevron" />
              </span>
            </div>
            <div className="mt-4 border-t border-line pt-3 text-[10px] uppercase tracking-[.1em] text-muted">
              {o.note}
            </div>
          </button>
        ))}
        <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-muted">
          <Icon name="lock" size={13} />
          256-bit TLS protected payment
        </div>
      </div>
    </>
  );
}
