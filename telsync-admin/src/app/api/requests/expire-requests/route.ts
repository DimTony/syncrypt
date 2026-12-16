import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Protect the cron endpoint
    const authHeader = request.headers.get("authorization");

    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    await connectDB();

    const now = new Date();

    // Expire completed requests whose encryption period has ended
    const result = await EncryptionRequest.updateMany(
      {
        status: "completed",
        "encryption.expiresAt": { $lte: now },
      },
      {
        $set: {
          status: "expired",
          "encryption.status": "expired",
        },
      },
    );

    return NextResponse.json({
      success: true,
      message: "Expired requests processed successfully.",
      expiredCount: result.modifiedCount,
      checkedAt: now,
    });
  } catch (error) {
    console.error("Expire requests cron error:", error);

    return NextResponse.json(
      { success: false, error: "Failed to expire requests." },
      { status: 500 },
    );
  }
}
