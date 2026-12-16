import { NextResponse } from "next/server";
import TACRecord from "@/models/TACRecord";
import DevicePrice from "@/models/DevicePrice";
import { connectDB } from "@/lib/db";
import { IdentifiedDevice } from "@/lib/types";
import { isValidImei, normalizeUSPhone } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    await connectDB();

    const { pairs } = await req.json();

    if (!Array.isArray(pairs) || pairs.length !== 2) {
      return NextResponse.json(
        { message: "Exactly two devices are required." },
        { status: 400 },
      );
    }

    if (pairs[0]?.imei === pairs[1]?.imei) {
      return NextResponse.json(
        {
          message: "The two devices must have different IMEIs.",
          code: "DUPLICATE_IMEI",
        },
        { status: 400 },
      );
    }

    const devices: IdentifiedDevice[] = [];

    for (let i = 0; i < pairs.length; i++) {
      const { phone: rawPhone, imei } = pairs[i] ?? {};

      const phone = normalizeUSPhone(rawPhone);
      if (!phone) {
        return NextResponse.json(
          {
            message: `Enter a valid US phone number for Device ${i + 1}.`,
            code: "INVALID_PHONE",
          },
          { status: 400 },
        );
      }

      if (!isValidImei(imei)) {
        return NextResponse.json(
          {
            message: `Invalid IMEI for Device ${i + 1}. Check for a mistyped digit.`,
            code: "INVALID_IMEI",
          },
          { status: 400 },
        );
      }

      // Extract the first 8 digits.
      const tac = imei.substring(0, 8);

      const device = await TACRecord.findOne({ tac }).lean();

      if (!device) {
        return NextResponse.json(
          {
            message: `Device ${i + 1} could not be identified.`,
            code: "DEVICE_NOT_FOUND",
          },
          { status: 404 },
        );
      }

      const pricing = await DevicePrice.findOne({
        manufacturer: device.manufacturer,
        model: device.model,
        isActive: true,
      }).lean();

      if (!pricing) {
        return NextResponse.json(
          {
            message: `Pricing unavailable for ${device.model}.`,
            code: "PRICE_NOT_FOUND",
          },
          { status: 404 },
        );
      }

      devices.push({
        phone,
        tac,
        imei,
        manufacturer: device.manufacturer,
        model: device.model,
        price: pricing.price,
        currency: pricing.currency,
      });
    }

    const total = devices.reduce((sum, device) => sum + device.price, 0);

    return NextResponse.json({
      success: true,
      devices,
      total,
      currency: "USD",
    });
  } catch (error) {
    console.error("Device identification error:", error);

    return NextResponse.json(
      { message: "Unable to identify devices." },
      { status: 500 },
    );
  }
}
