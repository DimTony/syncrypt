"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { Button, ButtonLink, FlowHeader } from "@/components/ui";
import { findPlan, formatMoney } from "@/lib/site";
import { createCheckout } from "../actions";
import { useOrder } from "../order-context";

export default function ReviewPage() {
  const router = useRouter();
  const { order } = useOrder();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const plan = order.planId ? findPlan(order.planId) : undefined;
  const ready = Boolean(order.email && plan);

  useEffect(() => {
    if (!ready) router.replace("/start");
  }, [ready, router]);

  if (!plan) return null;

  const pay = () =>
    startTransition(async () => {
      setError("");
      const result = await createCheckout({
        name: order.name,
        email: order.email,
        planId: plan.id,
      });
      if ("url" in result) window.location.assign(result.url);
      else setError(result.error);
    });

  return (
    <>
      <FlowHeader
        title="Review and pay."
        subtitle="You'll enter your card on Stripe's checkout page. We never see your card number."
        step={3}
        backHref="/start/options"
      />
      <div className="space-y-3 px-5 pb-10">
        <dl className="space-y-3 rounded-[22px] border border-line bg-panel p-5 text-xs">
          {[
            ["Name", order.name],
            ["Email", order.email],
            ["Option", plan.name],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 break-words text-right text-white">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-end justify-between rounded-[22px] border border-lime/20 bg-lime/[.06] p-5">
          <div>
            <p className="text-[10px] uppercase tracking-[.14em] text-lime">Total</p>
            <p className="mt-2 text-xs text-muted">One-time payment</p>
          </div>
          <p className="text-[29px] font-medium tracking-tight text-white">
            {formatMoney(plan.amount)}
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-xs text-red-300"
          >
            {error}
          </p>
        )}
        <Button disabled={pending} onClick={pay}>
          {pending ? "Opening checkout…" : "Continue to Stripe"} <Icon name="arrow" />
        </Button>
        <ButtonLink variant="ghost" href="/start">
          Edit details
        </ButtonLink>
      </div>
    </>
  );
}
