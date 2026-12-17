import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const filter = req.nextUrl.searchParams.get("filter") || "all";

    const now = new Date();

    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const query: Record<string, any> = {
      status: { $nin: ["cancelled", "failed"] },
    };

    if (filter === "active") {
      query["encryption.status"] = "active";
      query["encryption.expiresAt"] = { $gt: sevenDaysFromNow };
    }

    if (filter === "expiring") {
      query["encryption.status"] = "active";
      query["encryption.expiresAt"] = {
        $gt: now,
        $lte: sevenDaysFromNow,
      };
    }

    if (filter === "expired") {
      query.$or = [
        { "encryption.status": "expired" },
        {
          "encryption.expiresAt": {
            $lte: now,
            $ne: null,
          },
        },
      ];
    }

    const requests = await EncryptionRequest.find(query)
      .select("reference pairs encryption status createdAt updatedAt")
      .sort({ "encryption.expiresAt": 1 })
      .lean();

    const pairs = requests.map((request) => {
      const expiresAt = request.encryption?.expiresAt;
      const activatedAt = request.encryption?.activatedAt;

      const isExpired = !!expiresAt && new Date(expiresAt) <= now;

      const isExpiringSoon =
        !!expiresAt &&
        new Date(expiresAt) > now &&
        new Date(expiresAt) <= sevenDaysFromNow;

      let pairStatus = "Active";

      if (isExpired || request.encryption?.status === "expired") {
        pairStatus = "Expired";
      } else if (isExpiringSoon) {
        pairStatus = "Expiring soon";
      }

      return {
        id: request._id.toString(),
        reference: request.reference,
        status: pairStatus,
        encryptionStatus: request.encryption?.status,
        activatedAt,
        expiresAt,
        pairs: request.pairs,
        devices: request.pairs.length,
      };
    });

    return NextResponse.json({
      success: true,
      count: pairs.length,
      pairs,
    });
  } catch (error) {
    console.error("Fetch encryption pairs error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch encryption pairs",
      },
      { status: 500 },
    );
  }
}
