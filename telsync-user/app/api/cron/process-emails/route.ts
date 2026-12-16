
import { connectDB } from "@/lib/db";
import EmailOutbox from "@/models/EmailOutbox";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    // Protect the worker endpoint.
    const authorization = request.headers.get("authorization");

    if (
      !process.env.CRON_SECRET ||
      authorization !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const results = {
      sent: 0,
      failed: 0,
      skipped: 0,
    };

    // Process a maximum of 20 emails per execution.
    for (let i = 0; i < 20; i++) {
      const now = new Date();

      // Atomically claim an email so concurrent workers
      // don't normally process the same job.
      const job = await EmailOutbox.findOneAndUpdate(
        {
          attempts: { $lt: 5 },
          nextAttemptAt: { $lte: now },
          $or: [
            { status: "pending" },
            {
              status: "processing",
              lockedUntil: { $lte: now },
            },
          ],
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
        {
          new: true,
          sort: { createdAt: 1 },
        }
      );

      if (!job) break;

      try {
        await transporter.sendMail({
          from: `"Telsync" <${process.env.SMTP_FROM}>`,
          to: job.to,
          subject: job.subject,
          html: job.html,
          text: job.text,
        });

        await EmailOutbox.updateOne(
          {
            _id: job._id,
            status: "processing",
          },
          {
            $set: {
              status: "sent",
              sentAt: new Date(),
              lockedUntil: null,
              lastError: null,
            },
          }
        );

        results.sent++;
      } catch (error: any) {
        const message =
          error?.message || "Unknown email delivery error";

        const permanentlyFailed = job.attempts >= 5;

        // Exponential backoff: 1, 2, 4, 8, 16 minutes.
        const delayMinutes = Math.pow(2, job.attempts - 1);

        await EmailOutbox.updateOne(
          {
            _id: job._id,
            status: "processing",
          },
          {
            $set: {
              status: permanentlyFailed ? "failed" : "pending",
              lastError: message,
              nextAttemptAt: new Date(
                Date.now() + delayMinutes * 60 * 1000
              ),
              lockedUntil: null,
            },
          }
        );

        results.failed++;

        console.error(
          `Email delivery failed (${job.reference}):`,
          message
        );
      }
    }

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error: any) {
    console.error("Email worker error:", error);

    return NextResponse.json(
      { error: "Email worker failed" },
      { status: 500 }
    );
  }
}
