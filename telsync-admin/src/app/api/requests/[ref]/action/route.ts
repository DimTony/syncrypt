import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
// import { getServerSession } from "next-auth"; // adjust to your auth
// import { authOptions } from "@/lib/auth"; // adjust to your auth

export const dynamic = "force-dynamic";

type Action =
  | "verify_payment"
  | "reject_payment"
  | "start_processing"
  | "complete"
  | "cancel";

// Allowed transitions per action
const TRANSITIONS: Record<
  Action,
  { from: string[]; to: string; payment?: string; encryption?: string }
> = {
  verify_payment: {
    from: ["pending_payment"],
    to: "payment_verified",
    payment: "verified",
    encryption: "processing",
  },
  reject_payment: {
    from: ["pending_payment", "payment_verified"],
    to: "cancelled",
    payment: "rejected",
  },
  start_processing: {
    from: ["payment_verified"],
    to: "processing",
    encryption: "processing",
  },
  complete: {
    from: ["processing"],
    to: "completed",
    encryption: "active",
  },
  cancel: {
    from: ["pending_payment", "payment_verified", "processing", "completed"],
    to: "cancelled",
  },
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ ref: string }> },
) {
  try {
    await connectDB();
    const { ref } = await params;
    const body = await request.json();
    const action = body.action as Action;

    if (!action || !(action in TRANSITIONS)) {
      return NextResponse.json(
        { success: false, error: "Invalid action." },
        { status: 400 },
      );
    }

    const admin = await requireAdmin();

    if (!admin?.email || !admin?.name) {
      return NextResponse.json(
        { success: false, error: "Unauthorized." },
        { status: 401 },
      );
    }

    const doc = await EncryptionRequest.findOne({ reference: ref });
    if (!doc) {
      return NextResponse.json(
        { success: false, error: "Request not found." },
        { status: 404 },
      );
    }

    const rule = TRANSITIONS[action];
    if (!rule.from.includes(doc.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot ${action.replace("_", " ")} from status "${doc.status}".`,
        },
        { status: 409 },
      );
    }

    // Apply transition
    doc.status = rule.to as any;

    if (rule.to === "cancelled") {
      doc.encryption.cancelledAt = new Date();
    }

    if (rule.payment) {
      doc.payment.status = rule.payment as any;
      if (rule.payment === "verified") {
        doc.payment.verifiedAt = new Date();
        doc.payment.verifiedBy = (admin.name as any) ?? null;
      }
    }

    if (rule.encryption) {
      doc.encryption.status = rule.encryption as any;
      if (rule.encryption === "active") {
        doc.encryption.activatedAt = new Date();

        const expires = new Date();
        expires.setUTCMonth(expires.getUTCMonth() + 1);
        doc.encryption.expiresAt = expires;
      }
    }

    await doc.save();

    return NextResponse.json({
      success: true,
      status: doc.status,
      paymentStatus: doc.payment.status,
      encryptionStatus: doc.encryption.status,
    });
  } catch (error) {
    console.error("Request action error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to perform action." },
      { status: 500 },
    );
  }
}
