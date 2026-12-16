import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const ref = searchParams.get("ref");

    if (!ref) {
      return NextResponse.json(
        { error: "Request reference is required" },
        { status: 400 },
      );
    }

    const record = await EncryptionRequest.findOne({
      reference: ref,
    })
      .select(
        "reference pairs total currency payment.method payment.status status encryption.status createdAt",
      )
      .lean();

    if (!record) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 },
      );
    }

    // Only return fields needed by the confirmation page.
    // Mask sensitive device identifiers.
    const data = {
      reference: record.reference,
      pairs: record.pairs.map((pair) => ({
        // phone: pair.phone.replace(/\d(?=\d{4})/g, "*"),
        // imei: pair.imei.replace(/\d(?=\d{4})/g, "*"),
        phone: pair.phone,
        imei: pair.imei,
        manufacturer: pair.manufacturer,
        model: pair.model,
        price: pair.price,
      })),
      total: record.total,
      currency: record.currency,
      payment: {
        method: record.payment.method,
        status: record.payment.status,
      },
      status: record.status,
      encryption: record.encryption,
      createdAt: record.createdAt,
    };

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Fetch transaction error:", error);

    return NextResponse.json(
      { error: "Failed to fetch transaction" },
      { status: 500 },
    );
  }
}
