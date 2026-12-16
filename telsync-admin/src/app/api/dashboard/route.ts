import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PERIODS = {
  "30d": { label: "Last 30 days", months: 0, days: 30, groupBy: "day" as const },
  "6m": { label: "Last 6 months", months: 6, days: 0, groupBy: "month" as const },
};

function getDelta(current: number, previous: number) {
  if (previous === 0) return current > 0 ? "New" : "0%";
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

function fillRevenueDates(
  rows: any[],
  start: Date,
  end: Date,
  groupBy: "day" | "month",
) {
  const result: Record<string, number> = {};
  const current = new Date(start);

  while (current < end) {
    const key =
      groupBy === "day"
        ? current.toISOString().slice(0, 10)
        : current.toISOString().slice(0, 7);
    result[key] = 0;
    if (groupBy === "day") current.setUTCDate(current.getUTCDate() + 1);
    else current.setUTCMonth(current.getUTCMonth() + 1);
  }

  rows.forEach((row) => {
    // aggregate _id is { currency, date } — use _id.date
    const key = row._id?.date ?? row.date;
    if (key in result) result[key] += row.total;
  });

  return Object.entries(result).map(([date, revenue]) => ({ date, revenue }));
}

function formatDistribution(rows: any[], total: number) {
  return rows.map((row) => ({
    status: row._id,
    count: row.count,
    percentage: total > 0 ? Number(((row.count / total) * 100).toFixed(1)) : 0,
  }));
}

async function getRevenue(match: Record<string, unknown> = {}) {
  return EncryptionRequest.aggregate([
    { $match: { "payment.status": "verified", ...match } },
    { $group: { _id: "$currency", total: { $sum: "$total" } } },
  ]);
}

async function getRevenueChart(
  start: Date,
  end: Date,
  groupBy: "day" | "month",
) {
  return EncryptionRequest.aggregate([
    {
      $match: {
        "payment.status": "verified",
        "payment.verifiedAt": { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: {
          currency: "$currency",
          date:
            groupBy === "day"
              ? { $dateToString: { format: "%Y-%m-%d", date: "$payment.verifiedAt", timezone: "UTC" } }
              : { $dateToString: { format: "%Y-%m", date: "$payment.verifiedAt", timezone: "UTC" } },
        },
        total: { $sum: "$total" },
      },
    },
    { $sort: { "_id.date": 1 } },
  ]);
}

async function getRequestDistribution() {
  return EncryptionRequest.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
}

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const periodKey = searchParams.get("period") || "30d";
    const selectedPeriod =
      PERIODS[periodKey as keyof typeof PERIODS] || PERIODS["30d"];

    const now = new Date();
    const currentStart = new Date(now);
    if (selectedPeriod.months) {
      currentStart.setUTCMonth(currentStart.getUTCMonth() - selectedPeriod.months);
    } else {
      currentStart.setUTCDate(currentStart.getUTCDate() - selectedPeriod.days);
    }

    const previousStart = new Date(
      currentStart.getTime() - (now.getTime() - currentStart.getTime()),
    );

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
      chartRows,
      distributionRows,
      distributionTotal,
    ] = await Promise.all([
      EncryptionRequest.countDocuments(),
      EncryptionRequest.countDocuments({
        status: "pending_payment",
        "payment.status": "pending_verification",
      }),
      EncryptionRequest.countDocuments({ "encryption.status": "active" }),
      EncryptionRequest.countDocuments({ createdAt: { $gte: currentStart, $lte: now } }),
      EncryptionRequest.countDocuments({ createdAt: { $gte: previousStart, $lt: currentStart } }),
      EncryptionRequest.countDocuments({
        "encryption.status": "active",
        updatedAt: { $gte: currentStart, $lte: now },
      }),
      EncryptionRequest.countDocuments({
        "encryption.status": "active",
        updatedAt: { $gte: previousStart, $lt: currentStart },
      }),
      getRevenue(),
      // ✅ Use payment.verifiedAt for revenue period
      getRevenue({ "payment.verifiedAt": { $gte: currentStart, $lte: now } }),
      getRevenue({ "payment.verifiedAt": { $gte: previousStart, $lt: currentStart } }),
      getRevenueChart(currentStart, now, selectedPeriod.groupBy),
      getRequestDistribution(),
      EncryptionRequest.countDocuments(),
    ]);

    const distribution = formatDistribution(distributionRows, distributionTotal);

    const revenueByCurrency = allRevenue.map((item) => ({
      currency: item._id,
      amount: item.total,
      formatted: formatCurrency(item.total, item._id),
    }));

    const currentRevenueTotal = currentRevenue.reduce((s, i) => s + i.total, 0);
    const previousRevenueTotal = previousRevenue.reduce((s, i) => s + i.total, 0);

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

    // ✅ Fill chart dates with zeros so the line always renders
    const chart = fillRevenueDates(
      chartRows,
      currentStart,
      now,
      selectedPeriod.groupBy,
    );

    return NextResponse.json({
      success: true,
      period: periodKey,
      stats,
      revenue: {
        byCurrency: revenueByCurrency,
        chart,
      },
      distribution,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load dashboard statistics." },
      { status: 500 },
    );
  }
}