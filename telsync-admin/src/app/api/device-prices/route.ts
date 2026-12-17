import { connectDB } from "@/lib/db";
import DevicePrice from "@/models/DevicePrice";
import { NextRequest, NextResponse } from "next/server";

// GET: Fetch paginated device prices
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search")?.trim() || "";
    const active = searchParams.get("active");

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
    );

    const requestedLimit = Number.parseInt(
      searchParams.get("limit") || "20",
      10,
    );

    const limit = Math.min(
      100,
      Math.max(1, Number.isNaN(requestedLimit) ? 20 : requestedLimit),
    );

    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    // Escape special regex characters
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    if (search) {
      filter.$or = [
        { manufacturer: { $regex: escapedSearch, $options: "i" } },
        { model: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (active === "true") filter.isActive = true;
    if (active === "false") filter.isActive = false;

    // Fetch records and total count concurrently
    const [devices, total] = await Promise.all([
      DevicePrice.find(filter)
        .sort({ manufacturer: 1, model: 1, _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      DevicePrice.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: devices,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Fetch device prices error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch device prices",
      },
      { status: 500 },
    );
  }
}

// POST: Create a device price
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const {
      manufacturer,
      model,
      price,
      currency = "USD",
      isActive = true,
    } = body;

    if (
      typeof manufacturer !== "string" ||
      !manufacturer.trim() ||
      typeof model !== "string" ||
      !model.trim() ||
      typeof price !== "number" ||
      !Number.isSafeInteger(price) ||
      price < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid manufacturer, model and price in cents are required",
        },
        { status: 400 },
      );
    }

    const existing = await DevicePrice.findOne({
      manufacturer: manufacturer.trim(),
      model: model.trim(),
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "Pricing already exists for this device" },
        { status: 409 },
      );
    }

    const device = await DevicePrice.create({
      manufacturer: manufacturer.trim(),
      model: model.trim(),
      price,
      currency,
      isActive,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Device pricing created successfully",
        data: device,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Create device price error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "This device already has pricing configured",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to create device pricing" },
      { status: 500 },
    );
  }
}
