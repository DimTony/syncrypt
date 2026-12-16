"use client";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Transaction {
  reference: string;
  pairs: {
    phone: string;
    imei: string;
    manufacturer: string;
    model: string;
    price: number;
  }[];
  total: number;
  currency: string;
  payment: {
    method: string;
    status: string;
  };
  status: string;
  encryption: {
    status: string;
  };
  createdAt: string;
}

export default function Confirmation() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const ref = searchParams.get("ref");

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!ref) {
      setError("No transaction reference provided.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchTransaction() {
      try {
        const response = await fetch(
          `/api/encryption-requests/confirmation?ref=${encodeURIComponent(ref!)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to retrieve transaction.");
        }

        setTransaction(data);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchTransaction();

    return () => controller.abort();
  }, [ref]);

  const copyReference = async () => {
    if (!transaction) return;

    try {
      await navigator.clipboard.writeText(transaction.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Unable to copy reference.");
    }
  };

  if (loading) {
    return (
      <div className="px-5 py-20 text-center">
        <Icon name="loader" size={30} />
        <p className="mt-4 text-sm text-muted">
          Retrieving your transaction...
        </p>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="px-5 py-20 text-center">
        <div className="w-full flex items-center justify-center">
          <Icon name="alert-circle" size={35} />
        </div>
        <h2 className="mt-5 text-xl text-white">Transaction not found</h2>
        <p className="mt-2 text-sm text-muted">{error}</p>
        <Button onClick={() => router.push("/")}>Return home</Button>
      </div>
    );
  }

  const paymentVerified = transaction.payment.status === "verified";

  const formatStatus = (value: string) =>
    value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

  const formatMethod = (value: string) => {
    if (value === "encryption_cards") return "Encryption Card";
    if (value === "debit_credit_card") return "Debit/Credit Card";
    return value;
  };

  return (
    <div className="px-5 pb-10 pt-14">
      {/* Status icon */}
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-[25px] border border-lime/25 bg-lime/10 text-lime">
        <Icon name="check" size={35} />
      </div>

      {/* Request status */}
      <div className="mt-7 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-300/10 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[.13em] text-amber-200">
          <Icon name="clock" size={13} />
          {formatStatus(transaction.status)}
        </div>

        <h1 className="mt-5 text-[34px] font-medium tracking-[-.045em] text-white">
          Request received.
        </h1>

        <p className="mx-auto mt-3 max-w-[330px] text-[13px] leading-5 text-muted">
          {paymentVerified
            ? "Your payment has been verified. We're preparing the encrypted connection between both devices."
            : "Your request has been received. Your payment details are awaiting verification before encryption can begin."}
        </p>
      </div>

      {/* Reference */}
      <div className="mt-8 rounded-[24px] border border-line bg-panel p-5">
        <p className="text-[10px] uppercase tracking-[.13em] text-muted">
          Request reference
        </p>

        <button
          onClick={copyReference}
          className="mt-2 flex w-full items-center justify-between text-xl font-medium tracking-[.06em] text-white"
        >
          {transaction.reference}

          <span className="text-lime">
            <Icon name={copied ? "check" : "copy"} size={18} />
          </span>
        </button>

        <div className="mt-5 space-y-3 border-t border-line pt-4 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Payment status</span>
            <span className="text-white">
              {formatStatus(transaction.payment.status)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Payment method</span>
            <span className="text-white">
              {formatMethod(transaction.payment.method)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Amount</span>
            <span className="text-white">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: transaction.currency,
                minimumFractionDigits: 2,
              }).format(transaction.total)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted">Encryption</span>
            <span className="text-white">
              {formatStatus(transaction.encryption.status)}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-muted">Date submitted</span>
            <span className="text-right text-white">
              {new Date(transaction.createdAt).toLocaleString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Devices */}
      <div className="mt-5 rounded-[24px] border border-line bg-panel p-5">
        <h2 className="text-sm font-medium text-white">Devices submitted</h2>

        <div className="mt-4 space-y-4">
          {transaction.pairs.map((pair, index) => (
            <div key={index} className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-muted">
                  Device {index + 1}
                </span>

                <span className="text-xs text-lime">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: transaction.currency,
                    minimumFractionDigits: 2,
                  }).format(pair.price / 100)}
                  {/* {transaction.currency} {pair.price.toLocaleString()} */}
                </span>
              </div>

              <h3 className="mt-2 text-sm font-medium text-white">
                {pair.manufacturer} {pair.model}
              </h3>

              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Phone</span>
                  <span className="text-white">{pair.phone}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-muted">IMEI</span>
                  <span className="text-white">{pair.imei}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Information */}
      <div className="my-5 rounded-2xl border border-lime/10 bg-lime/[.04] p-4 text-left text-[11px] leading-5 text-muted">
        <span className="text-lime">Keep this reference.</span> You can use it
        to check your request progress at any time. Please retain it until your
        encryption request is completed.
      </div>

      <Button onClick={() => router.push("/status")}>
        Check Request Status <Icon name="arrow" />
      </Button>

      <div className="mt-3">
        <Button variant="ghost" onClick={() => router.push("/")}>
          Return home
        </Button>
      </div>
    </div>
  );
}
