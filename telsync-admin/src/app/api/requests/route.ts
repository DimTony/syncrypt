import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Map internal statuses to the UI filter buckets
const STATUS_MAP: Record<string, "Pending" | "Review" | "Approved" | "Rejected"> = {
  pending_payment: "Pending",
  payment_verified: "Review",
  processing: "Review",
  completed: "Approved",
  cancelled: "Rejected",
  failed: "Rejected",
  expired: "Rejected",
};

const METHOD_LABELS: Record<string, string> = {
  encryption_cards: "Encryption cards",
  debit_credit_card: "Debit / credit card",
};

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatTime(date: Date) {
  // e.g. "2 min ago", "3 hr ago", "Jun 12"
  const diff = Date.now() - new Date(date).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const days = Math.floor(hr / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const match: Record<string, unknown> = {};

    if (status && status !== "All") {
      // Reverse-map UI bucket -> internal statuses
      const internal = Object.entries(STATUS_MAP)
        .filter(([, bucket]) => bucket === status)
        .map(([key]) => key);
      if (internal.length) match.status = { $in: internal };
    }

    if (q) {
      const rx = new RegExp(q, "i");
      match.$or = [
        { reference: rx },
        { "pairs.phone": rx },
        { "pairs.imei": rx },
      ];
    }

    const docs = await EncryptionRequest.find(match)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const requests = docs.map((doc: any) => ({
      ref: doc.reference,
      status: STATUS_MAP[doc.status] ?? "Pending",
      time: formatTime(doc.createdAt),
      a: doc.pairs?.[0]?.phone ?? "—",
      b: doc.pairs?.[1]?.phone ?? "—",
      devices: (doc.pairs ?? [])
        .map((p: any) => `${p.manufacturer} ${p.model}`)
        .join(" · "),
      method: METHOD_LABELS[doc.payment?.method] ?? "—",
      amount: formatCurrency(doc.total ?? 0, doc.currency ?? "USD"),
    }));

    return NextResponse.json({ success: true, requests });
  } catch (error) {
    console.error("Requests list error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load requests." },
      { status: 500 },
    );
  }
}