
import { connectDB } from "@/lib/db";
import DevicePrice from "@/models/DevicePrice";
import { NextRequest, NextResponse } from "next/server";

// GET: Fetch all device prices
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || "";
    const active = searchParams.get("active");

    const filter: Record<string, any> = {};

    if (search) {
      filter.$or = [
        { manufacturer: { $regex: search, $options: "i" } },
        { model: { $regex: search, $options: "i" } },
      ];
    }

    if (active === "true") filter.isActive = true;
    if (active === "false") filter.isActive = false;

    const devices = await DevicePrice.find(filter)
      .sort({ manufacturer: 1, model: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: devices,
    });
  } catch (error) {
    console.error("Fetch device prices error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch device prices" },
      { status: 500 }
    );
  }
}

// POST: Create a device price
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const { manufacturer, model, price, currency = "USD", isActive = true } = body;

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
        { success: false, message: "Valid manufacturer, model and price in cents are required" },
        { status: 400 }
      );
    }

    const existing = await DevicePrice.findOne({
      manufacturer: manufacturer.trim(),
      model: model.trim(),
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "Pricing already exists for this device" },
        { status: 409 }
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
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create device price error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "This device already has pricing configured" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to create device pricing" },
      { status: 500 }
    );
  }
}
