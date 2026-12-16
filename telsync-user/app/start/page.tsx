"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { Button, Field, FlowHeader } from "@/components/ui";
import { isEmail } from "@/lib/site";
import { useOrder } from "./order-context";

export default function DetailsPage() {
  const router = useRouter();
  const { order, update } = useOrder();
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!order.name.trim()) next.name = "Enter your name.";
    if (!isEmail(order.email.trim())) next.email = "Enter a valid email address.";
    setErrors(next);
    if (!Object.keys(next).length) router.push("/start/devices");
  };

  return (
    <>
      <FlowHeader
        title="Your details."
        subtitle="We use your email for your payment receipt."
        step={1}
        back={() => router.back()}
      />
      <form onSubmit={submit} noValidate className="space-y-4 px-5 pb-10">
        <div className="space-y-4 rounded-[22px] border border-line bg-panel/70 p-4">
          <Field
            id="name"
            label="Name"
            autoComplete="name"
            placeholder="Your name"
            value={order.name}
            onChange={(e) => update({ name: e.target.value })}
            error={errors.name}
          />
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={order.email}
            onChange={(e) => update({ email: e.target.value })}
            error={errors.email}
          />
        </div>
        <Button type="submit">
          Continue <Icon name="arrow" />
        </Button>
      </form>
    </>
  );
}
