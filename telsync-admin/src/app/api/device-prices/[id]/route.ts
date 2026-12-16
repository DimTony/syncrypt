
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import DevicePrice from "@/models/DevicePrice";

type Context = {
  params: Promise<{ id: string }>;
};

// GET: Fetch a single device price
export async function GET(
  _req: NextRequest,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid device ID" },
        { status: 400 }
      );
    }

    const device = await DevicePrice.findById(id);

    if (!device) {
      return NextResponse.json(
        { success: false, message: "Device pricing not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: device,
    });
  } catch (error) {
    console.error("Get device price error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch device pricing" },
      { status: 500 }
    );
  }
}

// PATCH: Update device pricing
export async function PATCH(
  req: NextRequest,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid device ID" },
        { status: 400 }
      );
    }

    const body = await req.json();

    const allowedFields = [
      "manufacturer",
      "model",
      "price",
      "currency",
      "isActive",
    ];

    const updates: Record<string, any> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updates[field] = body[field];
      }
    }

    if (!Object.keys(updates).length) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided" },
        { status: 400 }
      );
    }

    if (
      "manufacturer" in updates &&
      (typeof updates.manufacturer !== "string" ||
        !updates.manufacturer.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid manufacturer" },
        { status: 400 }
      );
    }

    if (
      "model" in updates &&
      (typeof updates.model !== "string" || !updates.model.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid model" },
        { status: 400 }
      );
    }

    if ("price" in updates &&
      (typeof updates.price !== "number" ||
        !Number.isSafeInteger(updates.price) ||
        updates.price < 0)
    ) {
      return NextResponse.json(
        { success: false, message: "Price must be a non-negative integer in cents" },
        { status: 400 }
      );
    }

    if ("isActive" in updates && typeof updates.isActive !== "boolean") {
      return NextResponse.json(
        { success: false, message: "isActive must be a boolean" },
        { status: 400 }
      );
    }

    if ("currency" in updates &&
      (typeof updates.currency !== "string" ||
        !/^[A-Z]{3}$/.test(updates.currency))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid currency code" },
        { status: 400 }
      );
    }

    if ("manufacturer" in updates) {
      updates.manufacturer = updates.manufacturer.trim();
    }

    if ("model" in updates) {
      updates.model = updates.model.trim();
    }

    const device = await DevicePrice.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!device) {
      return NextResponse.json(
        { success: false, message: "Device pricing not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Device pricing updated successfully",
      data: device,
    });
  } catch (error: any) {
    console.error("Update device price error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "Another device already uses this manufacturer and model combination" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to update device pricing" },
      { status: 500 }
    );
  }
}

// DELETE: Remove device pricing
export async function DELETE(
  _req: NextRequest,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid device ID" },
        { status: 400 }
      );
    }

    const device = await DevicePrice.findByIdAndDelete(id);

    if (!device) {
      return NextResponse.json(
        { success: false, message: "Device pricing not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Device pricing deleted successfully",
    });
  } catch (error) {
    console.error("Delete device price error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete device pricing" },
      { status: 500 }
    );
  }
}
