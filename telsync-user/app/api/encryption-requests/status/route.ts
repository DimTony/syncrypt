import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  await connectDB();

  const { pairs } = await request.json();

  const record = await EncryptionRequest.findOne({
    $or: [
      {
        "pairs.0.phone": pairs[0].phone,
        "pairs.0.imei": pairs[0].imei,
        "pairs.1.phone": pairs[1].phone,
        "pairs.1.imei": pairs[1].imei,
      },
      {
        "pairs.0.phone": pairs[1].phone,
        "pairs.0.imei": pairs[1].imei,
        "pairs.1.phone": pairs[0].phone,
        "pairs.1.imei": pairs[0].imei,
      },
    ],
  });

  if (!record) {
    return NextResponse.json({
      status: "not_started",
      activatedAt: null,
      expiresAt: null,
    });
  }

  return NextResponse.json({
    status: record.status,
    activatedAt: record.encryption.activatedAt,
    expiresAt: record.encryption.expiresAt,
  });
}
