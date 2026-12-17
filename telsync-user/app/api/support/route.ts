import { connectDB } from "@/lib/db";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import Support from "@/models/Support";
import EmailOutbox from "@/models/EmailOutbox";
import { supportNotificationEmail } from "@/lib/emailTemplates";

export async function POST(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const subject =
      typeof body.subject === "string" ? body.subject.trim() : "";

    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 },
      );
    }

    if (
      name.length > 100 ||
      email.length > 254 ||
      subject.length > 150 ||
      message.length < 10 ||
      message.length > 5000
    ) {
      return NextResponse.json(
        { error: "Please check your input and try again." },
        { status: 400 },
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    if (!process.env.ADMIN_EMAIL) {
      throw new Error("ADMIN_EMAIL is not configured.");
    }

    // Create the support request.
    const support = await Support.create({
      name,
      email,
      subject,
      message,
      status: "open",
      emailStatus: "pending",
    });

    const ticketId = support._id.toString();

    // Create the admin notification email job.
    const emailJob = await EmailOutbox.create({
      to: process.env.ADMIN_EMAIL,
      subject: `New support request: ${subject}`,
      html: supportNotificationEmail({
        name,
        email,
        subject,
        message,
        ticketId,
      }),
      text: `
New Support Request

Ticket ID: ${ticketId}

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
      `,
      type: "support_notification",
      reference: ticketId,
    });

    // Immediately attempt email delivery.
    try {
      // Atomically claim the email job.
      const claimedJob = await EmailOutbox.findOneAndUpdate(
        {
          _id: emailJob._id,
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
            from: `"Telsyncrypt" <${process.env.SMTP_FROM}>`,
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

          await Support.updateOne(
            { _id: support._id },
            {
              $set: {
                emailStatus: "sent",
              },
            },
          );

          console.log(`Support notification sent: ${ticketId}`);
        } catch (emailError: any) {
          console.error(
            "Immediate support email failed:",
            emailError,
          );

          // Return the job to pending for the retry cron.
          await EmailOutbox.updateOne(
            {
              _id: claimedJob._id,
              status: "processing",
            },
            {
              $set: {
                status: "pending",
                lockedUntil: null,
                lastError:
                  emailError?.message || "Email delivery failed",
                nextAttemptAt: new Date(),
              },
            },
          );
        }
      }
    } catch (error) {
      // Email delivery must not affect support submission.
      console.error("Support email processing error:", error);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your support request has been submitted successfully.",
        ticketId,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Support request error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to submit support request.",
      },
      { status: 500 },
    );
  }
}