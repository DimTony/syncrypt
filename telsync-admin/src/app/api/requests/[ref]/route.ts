import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pending",
  payment_verified: "Review",
  processing: "Review",
  completed: "Approved",
  cancelled: "Rejected",
  failed: "Rejected",
  expired: "Rejected",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending_verification: "Pending",
  verified: "Verified",
  rejected: "Rejected",
};

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDateTime(date: Date) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ref: string }> },
) {
  try {
    await connectDB();
    const { ref } = await params;

    const doc = await EncryptionRequest.findOne({ reference: ref }).lean();
    if (!doc) {
      return NextResponse.json(
        { success: false, error: "Request not found." },
        { status: 404 },
      );
    }

    const d: any = doc;

    // Build devices from pairs
    const devices = (d.pairs ?? []).map((p: any, i: number) => ({
      label: `Phone ${i === 0 ? "A" : "B"}`,
      phone: p.phone,
      imei: p.imei,
      tac: p.tac,
      brand: p.manufacturer,
      model: p.model,
      // schema has no "finish" field — omit or derive if you add one
      finish: p.finish ?? "—",
      price: formatCurrency(p.price ?? 0, d.currency ?? "USD"),
    }));

    // Card info: prefer encryption card, else gateway card
    const card = buildCard(d);

    // Timeline derived from timestamps/status
    const timeline = buildTimeline(d);

    return NextResponse.json({
      success: true,
      request: {
        ref: d.reference,
        status: STATUS_LABELS[d.status] ?? "Pending",
        rawStatus: d.status,
        submitted: formatDateTime(d.createdAt),
        amount: formatCurrency(d.total ?? 0, d.currency ?? "USD"),
        currency: d.currency ?? "USD",
        devices,
        card,
        timeline,
        payment: {
          method: d.payment?.method ?? null,
          status: PAYMENT_STATUS_LABELS[d.payment?.status] ?? "Pending",
          rawStatus: d.payment?.status ?? null,
          verifiedAt: d.payment?.verifiedAt ?? null,
        },
        encryption: {
          status: d.encryption?.status ?? "not_started",
          activatedAt: d.encryption?.activatedAt ?? null,
          expiresAt: d.encryption?.expiresAt ?? null,
        },
      },
    });
  } catch (error) {
    console.error("Request detail error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load request." },
      { status: 500 },
    );
  }
}

function buildCard(d: any) {
  const encCard = d.payment?.encryptionCards?.[0];
  if (encCard) {
    return {
      holder: "—", // not stored on encryption cards
      network: "Encryption card",
      last4: String(encCard.serialNumber ?? "").slice(-4) || "—",
      zip: "—",
      status:
        encCard.verificationStatus === "verified"
          ? "Verified"
          : encCard.verificationStatus === "rejected"
            ? "Rejected"
            : "Pending",
      images: d.payment.encryptionCards.map((c: any) => ({
        url: c.image?.url,
        publicId: c.image?.publicId,
      })),
    };
  }

  const gw = d.payment?.gateway;
  if (gw) {
    // cardNumber is select:false, so it won't be present unless explicitly selected.
    // If you need last4 here, add .select("+payment.gateway.cardNumber") on the query.
    return {
      holder: "—",
      network: "Card",
      last4: String(gw.cardNumber ?? "").slice(-4) || "—",
      zip: gw.zip ?? "—",
      status:
        gw.verificationStatus === "verified"
          ? "Verified"
          : gw.verificationStatus === "rejected"
            ? "Rejected"
            : "Pending",
      images: [],
    };
  }

  return {
    holder: "—",
    network: "—",
    last4: "—",
    zip: "—",
    status: "Pending",
    images: [],
  };
}

function buildTimeline(d: any) {
  const steps: { title: string; time: string }[] = [
    { title: "Request submitted", time: formatDateTime(d.createdAt) },
  ];

  if (d.payment?.verifiedAt) {
    steps.push({
      title: "Payment verified",
      time: formatDateTime(d.payment.verifiedAt),
    });
  }
  if (d.encryption?.activatedAt) {
    steps.push({
      title: "Encryption activated",
      time: formatDateTime(d.encryption.activatedAt),
    });
  }
  if (d.encryption?.expiresAt) {
    steps.push({
      title: "Encryption expires",
      time: formatDateTime(d.encryption.expiresAt),
    });
  }

  // If nothing beyond submission, mark current as last
  return steps;
}