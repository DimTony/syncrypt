"use client";

// import type { Metadata } from "next";
import { redirect, useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { Button, Field, FlowHeader } from "@/components/ui";
import { useState } from "react";
import { Pair, StatusType } from "@/lib/types";
import { StatusResult } from "@/components/status-result";
import { DevicePairFields } from "@/components/device-pair-fields";

// export const metadata: Metadata = { title: "Order status" };

// async function lookUp(formData: FormData) {
//   "use server";
//   const reference = String(formData.get("reference") ?? "").trim();
//   redirect(reference ? `/order/${encodeURIComponent(reference)}` : "/status");
// }

export default function StatusPage() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [pairs, setPairs] = useState<[Pair, Pair]>([
    { phone: "", imei: "" },
    { phone: "", imei: "" },
  ]);
  const [result, setResult] = useState<StatusType | null>(null);
  const valid = pairs.every(
    (p) => p.phone.length === 10 && p.imei.length === 15,
  );

  const checkStatus = async () => {
    setRefreshing(true);

    try {
      const res = await fetch("/api/encryption-requests/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pairs }),
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Unable to check status.");
      }

      setResult(data.status);
    } catch (error) {
      console.error("Status check failed:", error);
    } finally {
      setRefreshing(false);
    }
  };

  if (result)
    return (
      <>
        <FlowHeader
          title="Status result."
          subtitle="Current encryption state for this exact device pair."
          back={() => setResult(null)}
        />
        <StatusResult
          type={result}
          setType={setResult}
          pairs={pairs}
          onRefresh={checkStatus}
          refreshing={refreshing}
        />
      </>
    );
  return (
    <>
      <FlowHeader
        title="Check encryption status."
        subtitle="Enter both phone-number and IMEI pairs exactly as submitted."
        back={() => router.back()}
      />
      <div className="space-y-4 px-5 pb-10">
        <DevicePairFields
          n={1}
          pair={pairs[0]}
          setPair={(p) => setPairs([p, pairs[1]])}
        />
        <DevicePairFields
          n={2}
          pair={pairs[1]}
          setPair={(p) => setPairs([pairs[0], p])}
        />
        <Button disabled={!valid} onClick={checkStatus}>
          {refreshing ? "Checking..." : `Check Status`}
          {!refreshing && <Icon name="arrow" />}
        </Button>
        <p className="text-center text-[10px] leading-4 text-muted">
          We use this information only to locate the matching encryption
          request.
        </p>
      </div>
    </>
  );
}
