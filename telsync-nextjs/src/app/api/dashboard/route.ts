
import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PERIOD_DAYS = 30;

function getDelta(current: number, previous: number) {
  if (previous === 0) {
    return current > 0 ? "New" : "0%";
  }

  const percentage = ((current - previous) / previous) * 100;

  return `${percentage >= 0 ? "+" : ""}${percentage.toFixed(1)}%`;
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}

async function getRevenue(match: Record<string, unknown> = {}) {
  return EncryptionRequest.aggregate([
    {
      $match: {
        "payment.status": "verified",
        ...match,
      },
    },
    {
      $group: {
        _id: "$currency",
        total: { $sum: "$total" },
      },
    },
  ]);
}

export async function GET() {
  try {
    await connectDB();

    const now = new Date();

    const currentStart = new Date(
      now.getTime() - PERIOD_DAYS * 24 * 60 * 60 * 1000
    );

    const previousStart = new Date(
      currentStart.getTime() - PERIOD_DAYS * 24 * 60 * 60 * 1000
    );

    // Request statistics
    const [
      totalRequests,
      pendingRequests,
      activeEncryptions,
      currentRequests,
      previousRequests,
      currentActive,
      previousActive,
      allRevenue,
      currentRevenue,
      previousRevenue,
    ] = await Promise.all([
      EncryptionRequest.countDocuments(),

      EncryptionRequest.countDocuments({
        status: "pending_payment",
        "payment.status": "pending_verification",
      }),

      EncryptionRequest.countDocuments({
        "encryption.status": "active",
      }),

      EncryptionRequest.countDocuments({
        createdAt: { $gte: currentStart, $lte: now },
      }),

      EncryptionRequest.countDocuments({
        createdAt: {
          $gte: previousStart,
          $lt: currentStart,
        },
      }),

      EncryptionRequest.countDocuments({
        "encryption.status": "active",
        updatedAt: { $gte: currentStart, $lte: now },
      }),

      EncryptionRequest.countDocuments({
        "encryption.status": "active",
        updatedAt: {
          $gte: previousStart,
          $lt: currentStart,
        },
      }),

      getRevenue(),

      getRevenue({
        updatedAt: { $gte: currentStart, $lte: now },
      }),

      getRevenue({
        updatedAt: {
          $gte: previousStart,
          $lt: currentStart,
        },
      }),
    ]);

    // Revenue breakdown by currency
    const revenueByCurrency = allRevenue.map((item) => ({
      currency: item._id,
      amount: item.total,
      formatted: formatCurrency(item.total, item._id),
    }));

    const currentRevenueTotal = currentRevenue.reduce(
      (sum, item) => sum + item.total,
      0
    );

    const previousRevenueTotal = previousRevenue.reduce(
      (sum, item) => sum + item.total,
      0
    );

    // Avoid adding different currencies together.
    const revenueValue =
      revenueByCurrency.length === 1
        ? revenueByCurrency[0].formatted
        : revenueByCurrency.length > 1
          ? "Multiple currencies"
          : "—";

    const revenueDelta =
      currentRevenue.length === 1 &&
      previousRevenue.length === 1 &&
      currentRevenue[0]._id === previousRevenue[0]._id
        ? getDelta(currentRevenueTotal, previousRevenueTotal)
        : "See breakdown";

    const stats = [
      {
        label: "Total requests",
        value: totalRequests.toLocaleString("en-US"),
        delta: getDelta(currentRequests, previousRequests),
        icon: "inbox",
        tone: "lime",
      },
      {
        label: "Pending requests",
        value: pendingRequests.toLocaleString("en-US"),
        delta: "Needs review",
        icon: "clock",
        tone: "amber",
      },
      {
        label: "Active encryptions",
        value: activeEncryptions.toLocaleString("en-US"),
        delta: getDelta(currentActive, previousActive),
        icon: "shield",
        tone: "blue",
      },
      {
        label: "Revenue",
        value: revenueValue,
        delta: revenueDelta,
        icon: "card",
        tone: "violet",
      },
    ];

    return NextResponse.json({
      success: true,
      stats,
      revenueByCurrency,
      period: `${PERIOD_DAYS} days`,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load dashboard statistics.",
      },
      { status: 500 }
    );
  }
}
