import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { IdentifiedDevice } from "@/lib/types";
import { isValidImei, normalizeUSPhone } from "@/lib/validators";
import TACRecord from "@/models/TACRecord";
import DevicePrice from "@/models/DevicePrice";
import EncryptionRequest from "@/models/EncyptionRequest";
import { customerConfirmationEmail } from "@/lib/emailTemplates";
import EmailOutbox from "@/models/EmailOutbox";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    // 1. Authenticate administrator.
    const admin = await requireAdmin();

    if (!admin?.email || !admin?.name) {
      return NextResponse.json(
        { success: false, error: "Unauthorized." },
        { status: 401 },
      );
    }

    // 2. Parse request.
    const body = await req.json();

    const { pairs, name, email } = body;

    // 3. Validate input.
    if (!Array.isArray(pairs) || pairs.length !== 2) {
      return NextResponse.json(
        { success: false, message: "Invalid request details" },
        { status: 400 },
      );
    }

    for (const device of pairs) {
      const imei = String(device.imei || "").replace(/\D/g, "");

      if (imei.length !== 15 || !device.phone?.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid device information" },
          { status: 400 },
        );
      }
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

    // Normalize the two pairs
    const normalizedPairs = devices.map((device: any) => ({
      phone: device.phone.trim(),
      imei: device.imei.trim(),
    }));

    const pairKey = JSON.stringify(
      normalizedPairs
        .map((pair: any) => ({
          phone: pair.phone,
          imei: pair.imei,
        }))
        .sort((a: any, b: any) =>
          `${a.phone}:${a.imei}`.localeCompare(`${b.phone}:${b.imei}`),
        ),
    );

    // Find an existing request with the same two pairs,
    // regardless of their order or payment method.
    const existingRequest = await EncryptionRequest.findOne({
      pairKey,
      status: {
        $nin: ["cancelled", "failed", "expired"],
      },
    }).select("reference status encryption payment.status createdAt");

    if (existingRequest) {
      return NextResponse.json(
        {
          exists: true,
          message: "A request with these device pairs already exists.",
          request: existingRequest,
          reference: existingRequest.reference,
        },
        { status: 200 },
      );
    }

    let record;

    // console.log('uiuuuuu}}}}}', devices)

    try {
      record = await EncryptionRequest.create({
        pairKey,
        pairs: devices,
        total: total / 100,
        currency: "USD",
        payment: {
          method: "manual",
          encryptionCards: [],
          gateway: null,
        },
        status: "pending_payment",
      });
    } catch (error: any) {
      if (error.code === 11000) {
        const existing = await EncryptionRequest.findOne({
          pairKey,
        }).select("reference status encryption payment.status createdAt");

        if (existing) {
          return NextResponse.json(
            {
              exists: true,
              message: "A request with these device pairs already exists.",
              request: existing,
            },
            { status: 200 },
          );
        }
      }

      throw error;
    }

    const emailJobs: {
      to: any;
      subject: string;
      html: string;
      type: "customer_confirmation" | "admin_notification";
      reference: string;
    }[] = [
      {
        to: email,
        subject: `Your Telsyncrypt request: ${record.reference}`,
        html: customerConfirmationEmail({
          name,
          reference: record.reference,
          total: record.total,
          currency: record.currency,
        }),
        type: "customer_confirmation" as const,
        reference: record.reference,
      },
    ];

    const savedJobs = await EmailOutbox.insertMany(emailJobs);

    // Immediately attempt the customer email.
    const customerJob = savedJobs.find(
      (job) => job.type === "customer_confirmation",
    );

    if (customerJob) {
      try {
        // Atomically claim the customer email.
        const claimedJob = await EmailOutbox.findOneAndUpdate(
          {
            _id: customerJob._id,
            status: "pending",
          },
          {
            $set: {
              status: "processing",
              lockedUntil: new Date(Date.now() + 120000),
            },
            $inc: {
              attempts: 1,
            },
          },
          { new: true },
        );

        if (claimedJob) {
          try {
            const transporter = nodemailer.createTransport({
              host: process.env.SMTP_HOST,
              port: Number(process.env.SMTP_PORT || 587),
              secure: Number(process.env.SMTP_PORT) === 465,
              auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD,
              },
            });

            await transporter.sendMail({
              from: `"Telsync" <${process.env.SMTP_FROM}>`,
              to: claimedJob.to,
              subject: claimedJob.subject,
              html: claimedJob.html,
              text: claimedJob.text,
            });

            await EmailOutbox.updateOne(
              {
                _id: claimedJob._id,
                status: "processing",
              },
              {
                $set: {
                  status: "sent",
                  sentAt: new Date(),
                  lockedUntil: null,
                  lastError: null,
                },
              },
            );

            console.log(`Customer confirmation sent: ${record.reference}`);
          } catch (emailError: any) {
            console.error("Immediate customer email failed:", emailError);

            // Keep it pending so the cron worker can retry.
            await EmailOutbox.updateOne(
              {
                _id: claimedJob._id,
                status: "processing",
              },
              {
                $set: {
                  status: "pending",
                  lockedUntil: null,
                  lastError: emailError?.message || "Email delivery failed",
                  nextAttemptAt: new Date(),
                },
              },
            );
          }
        }
      } catch (error) {
        // Do not fail the encryption request because of email delivery.
        console.error("Immediate email processing error:", error);
      }
    }

    return NextResponse.json({ reference: record.reference }, { status: 201 });
  } catch (error) {
    console.error("Manual encryption error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to initiate manual encryption",
      },
      { status: 500 },
    );
  }
}
