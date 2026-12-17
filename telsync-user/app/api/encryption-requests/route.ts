import { connectDB } from "@/lib/db";
import EncryptionRequest from "@/models/EncyptionRequest";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import EmailOutbox from "@/models/EmailOutbox";
import {
  customerConfirmationEmail,
  adminNotificationEmail,
} from "@/lib/emailTemplates";

export async function POST(request: Request) {
  await connectDB();

  try {
    const body = await request.json();

    const {
      name,
      email,
      devices,
      total,
      currency,
      method,
      pairs,
      uploadedImageTotal,
      payment,
    } = body;

    if (!name || !email || !devices || devices.length !== 2) {
      return NextResponse.json(
        { error: "Invalid request details" },
        { status: 400 },
      );
    }

    const amount = Number(total);

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid payment amount" },
        { status: 400 },
      );
    }

    if (!["encryption_cards", "debit_credit_card"].includes(payment?.method)) {
      return NextResponse.json(
        { error: "Invalid payment method" },
        { status: 400 },
      );
    }

    if (payment?.method === "encryption_cards") {
      const cards = payment.encryptionCards;

      if (!Array.isArray(cards) || cards.length === 0) {
        return Response.json(
          { error: "At least one encryption card is required" },
          { status: 400 },
        );
      }

      const requiredAmount = Number(total) / 100;

      const uploadedTotal = cards.reduce(
        (sum: number, card: any) => sum + Number(card.denomination),
        0,
      );

      if (
        cards.some(
          (card: any) =>
            !card.serialNumber?.trim() ||
            !Number.isFinite(Number(card.denomination)) ||
            Number(card.denomination) <= 0 ||
            !card.image?.publicId ||
            !card.image?.url,
        )
      ) {
        return Response.json(
          { error: "Invalid encryption card details" },
          { status: 400 },
        );
      }

      if (uploadedTotal < requiredAmount) {
        return Response.json(
          { error: "Encryption card total is insufficient" },
          { status: 400 },
        );
      }
    }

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
    // Check whether an active request already exists.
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

    // Delete the previous request if it was cancelled, failed, or expired.
    await EncryptionRequest.deleteOne({
      pairKey,
      status: {
        $in: ["cancelled", "failed", "expired"],
      },
    });

    // Create the new request.
    let record;

    try {
      record = await EncryptionRequest.create({
        pairKey,
        pairs: devices,
        total: amount,
        currency: currency || "USD",
        payment: {
          method: payment.method,
          encryptionCards:
            payment.method === "encryption_cards"
              ? payment.encryptionCards
              : [],
          gateway: payment.gateway || null,
        },
        status: "pending_payment",
      });
    } catch (error: any) {
      if (error.code === 11000) {
        const existing = await EncryptionRequest.findOne({
          pairKey,
          status: {
            $nin: ["cancelled", "failed", "expired"],
          },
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

    // const transporter = nodemailer.createTransport({
    //   host: process.env.SMTP_HOST,
    //   port: Number(process.env.SMTP_PORT || 587),
    //   secure: false,
    //   auth: {
    //     user: process.env.SMTP_USER,
    //     pass: process.env.SMTP_PASSWORD,
    //   },
    // });

    // try {
    //   await transporter.sendMail({
    //     from: `"Telsyncrypt" <${process.env.SMTP_FROM}>`,
    //     to: email,
    //     subject: `Request received: ${record.reference}`,
    //     html: `
    //     <h2>Your request has been received</h2>
    //     <p>Reference: <strong>${record.reference}</strong></p>
    //     <p>Total: ${record.currency} ${record.total.toFixed(2)}</p>
    //     <p>We will notify you once verification is complete.</p>
    //   `,
    //   });
    // } catch (error) {
    //   console.error("Email notification failed:", error);
    // }

    // return NextResponse.json({ reference: record.reference }, { status: 201 });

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

    if (process.env.ADMIN_EMAIL) {
      emailJobs.push({
        to: process.env.ADMIN_EMAIL,
        subject: `New encryption request: ${record.reference}`,
        html: adminNotificationEmail({
          name,
          email,
          reference: record.reference,
          total: record.total,
          currency: record.currency,
          paymentMethod: payment.method,
        }),
        type: "admin_notification" as const,
        reference: record.reference,
      });
    }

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
  } catch (error: any) {
    console.error("Encryption request error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create request" },
      { status: 500 },
    );
  }
}
