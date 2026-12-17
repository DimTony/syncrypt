import mongoose, { Schema, models, model } from "mongoose";

const EmailOutboxSchema = new Schema(
  {
    to: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
    },
    html: {
      type: String,
      required: true,
    },
    text: {
      type: String,
    },
    type: {
      type: String,
      enum: [
        "customer_confirmation",
        "admin_notification",
        "support_notification",
      ],
      required: true,
    },
    reference: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "sent", "failed"],
      default: "pending",
      index: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    maxAttempts: {
      type: Number,
      default: 5,
    },
    nextAttemptAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    lastError: {
      type: String,
      default: null,
    },
    sentAt: {
      type: Date,
      default: null,
    },
    lockedUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

// Prevent duplicate emails for the same request and recipient type.
EmailOutboxSchema.index({ reference: 1, type: 1 }, { unique: true });

EmailOutboxSchema.index({
  status: 1,
  nextAttemptAt: 1,
});

const EmailOutbox =
  models.EmailOutbox || model("EmailOutbox", EmailOutboxSchema);

export default EmailOutbox;
