"use client";

import { Field } from "@/components/field";
import { Icon } from "@/components/icon";
import { Button, FlowHeader } from "@/components/ui";
import { UploadItem } from "@/lib/types";
import { useRouter } from "next/navigation";
import { ChangeEvent, useEffect, useState } from "react";
import { useOrder } from "../order-context";
import { formatMoney } from "@/lib/site";

export default function CheckoutPage() {
  const router = useRouter();
  const { order } = useOrder();
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const valid =
    card.replace(/\s/g, "").length >= 15 &&
    expiry.length >= 5 &&
    cvc.length >= 3 &&
    address.trim().length > 0 &&
    city.trim().length > 0 &&
    state.trim().length > 0 &&
    zip.trim().length > 0 &&
    !submitting;

  useEffect(() => {
    if (!order.email) router.replace("/start");
  }, [order.email, router]);

  const handleCheckout = async () => {
    setSubmitting(true);

    const [expiryMonth, expiryYear] = expiry.split("/");

    try {
      const res = await fetch("/api/encryption-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: order.name,
          email: order.email,
          devices: order.devices,
          total: Number(order.total) / 100,
          currency: order.currency,
          method: order.method,
          pairs: order.pairs,
          payment: {
            method: "debit_credit_card",
            gateway: {
              cardHolder: name,
              cardNumber: card.replace(/\s/g, ""),
              expiryMonth: expiryMonth ?? "",
              expiryYear: expiryYear ?? "",
              cvv: cvc,
              address,
              city,
              state,
              zip,
            },
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Payment initialization failed");
      }

      // if (!data.authorizationUrl) {
      //   throw new Error("Paystack authorization URL missing");
      // }

      // window.location.href = data.authorizationUrl;
      router.push(`/start/confirmation?ref=${data.reference}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <FlowHeader
        title="Secure checkout."
        subtitle="Complete your one-time payment through our protected gateway."
        step={4}
        back={() => router.back()}
      />
      <div className="px-5 pb-10">
        <div className="rounded-[24px] border border-line bg-panel p-5">
          <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
            <span className="text-xs font-medium text-white">
              Payment details
            </span>
            <span className="flex items-center gap-1 text-[9px] uppercase tracking-[.1em] text-lime">
              <Icon name="lock" size={12} />
              Secure
            </span>
          </div>
          <div className="space-y-4">
            <Field
              label="Cardholder name"
              value={name}
              onChange={setName}
              placeholder="Name on card"
            />
            <Field
              label="Card number"
              value={card}
              onChange={(v) =>
                setCard(
                  v
                    .replace(/[^\d ]/g, "")
                    .slice(0, 19)
                    .replace(/(\d{4})(?=\d)/g, "$1 "),
                )
              }
              placeholder="0000 0000 0000 0000"
              inputMode="numeric"
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Expiry"
                value={expiry}
                onChange={(v) =>
                  setExpiry(
                    v
                      .replace(/\D/g, "")
                      .slice(0, 4)
                      .replace(/^(\d{2})(\d)/, "$1/$2"),
                  )
                }
                placeholder="MM/YY"
                inputMode="numeric"
              />
              <Field
                label="CVC"
                value={cvc}
                onChange={(v) => setCvc(v.replace(/\D/g, "").slice(0, 4))}
                placeholder="123"
                inputMode="numeric"
                hint="3 or 4 digits on your card."
              />
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-[24px] border border-line bg-panel p-5">
          <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
            <span className="text-xs font-medium text-white">
              Billing address
            </span>
          </div>
          <div className="space-y-4">
            <Field
              label="Address"
              value={address}
              onChange={setAddress}
              placeholder="Street address"
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="City"
                value={city}
                onChange={setCity}
                placeholder="City"
              />
              <Field
                label="State"
                value={state}
                onChange={setState}
                placeholder="State"
              />
            </div>
            <Field
              label="ZIP / Postal code"
              value={zip}
              onChange={setZip}
              placeholder="00000"
              inputMode="numeric"
            />
          </div>
        </div>

        <div className="my-4 rounded-[22px] border border-line bg-panel/60 p-4">
          <div className="mb-3 text-[10px] font-semibold uppercase tracking-[.12em] text-muted">
            Transaction summary
          </div>
          <div className="space-y-2 text-xs">
            {order.devices.map((device, index) => (
              <div key={index} className="flex justify-between text-muted">
                <span>{device.model} encryption</span>
                <span>{formatMoney(device.price)}</span>
              </div>
            ))}
            <div className="mt-3 flex justify-between border-t border-line pt-3 text-sm font-medium text-white">
              <span>Total due</span>
              <span>{formatMoney(order.total)}</span>
            </div>
          </div>
        </div>
        <Button disabled={!valid} onClick={handleCheckout}>
          {submitting ? "Processing..." : `Pay ${formatMoney(order.total)}`}
          {!submitting && <Icon name="lock" size={16} />}
        </Button>
        <p className="mt-4 text-center text-[10px] leading-4 text-muted">
          Payments are encrypted and processed securely.
          <br />
          Telsyncrypt never stores your card details.
        </p>
      </div>
    </>
  );
}
