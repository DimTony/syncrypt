import mongoose, { Schema, Document, Model } from "mongoose";
import Counter from "./Counter";


// Interfaces

export interface IEncryptionPair {
  phone: string;
  imei: string;
  tac: string;
  manufacturer: string;
  model: string;
  price: number;
}

export interface IEncryptionCard {
  serialNumber: string;
  denomination: number;
  image: {
    url: string;
    publicId: string;
  };
  verificationStatus: "pending" | "verified" | "rejected";
}

export interface IDebitCreditCard {
  cardHolder: string;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  verificationStatus: "pending" | "verified" | "rejected";
}

export interface IPayment {
  method: "encryption_cards" | "debit_credit_card";
  status: "pending_verification" | "verified" | "rejected";
  encryptionCards: IEncryptionCard[];
  gateway: IDebitCreditCard | null;
  verifiedAt: Date | null;
  verifiedBy: mongoose.Types.ObjectId | null;
}

export interface IEncryption {
  status: "not_started" | "processing" | "active" | "expired" | "failed";
  activatedAt: Date | null;
  expiresAt: Date | null;
  cancelledAt: Date | null;
}

export interface IEncryptionRequest extends Document {
  reference: string;
  pairKey: string;
  pairs: IEncryptionPair[];
  total: number;
  currency: string;
  payment: IPayment;
  encryption: IEncryption;
  status:
    | "pending_payment"
    | "payment_verified"
    | "processing"
    | "completed"
    | "failed"
    | "expired"
    | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

// Pair Schema

const EncryptionPairSchema = new Schema<IEncryptionPair>(
  {
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    imei: {
      type: String,
      required: true,
      trim: true,
    },
    tac: {
      type: String,
      required: true,
      trim: true,
    },
    manufacturer: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

// Encryption Card Schema

const EncryptionCardSchema = new Schema<IEncryptionCard>(
  {
    serialNumber: {
      type: String,
      required: true,
      trim: true,
    },
    denomination: {
      type: Number,
      required: true,
      min: 0,
    },
    image: {
      url: {
        type: String,
        required: true,
      },
      publicId: {
        type: String,
        required: true,
      },
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
  },
  { _id: false },
);

const DebitCreditCardSchema = new Schema<IDebitCreditCard>(
  {
    cardHolder: {
      type: String,
      required: true,
      trim: true
    },
    cardNumber: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    expiryMonth: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    expiryYear: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    cvv: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    zip: {
      type: String,
      required: true,
      trim: true,
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
  },
  { _id: false },
);

// Payment Schema

const PaymentSchema = new Schema<IPayment>(
  {
    method: {
      type: String,
      enum: ["encryption_cards", "debit_credit_card"],
      default: "encryption_cards",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending_verification", "verified", "rejected"],
      default: "pending_verification",
      required: true,
    },
    encryptionCards: {
      type: [EncryptionCardSchema],
      default: [],
    },
    gateway: {
      type: DebitCreditCardSchema,
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { _id: false },
);

// Encryption Schema

const EncryptionSchema = new Schema<IEncryption>(
  {
    status: {
      type: String,
      enum: ["not_started", "processing", "active", "expired", "failed"],
      default: "processing",
    },
    activatedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
);

// Main Encryption Request Schema

const EncryptionRequestSchema = new Schema<IEncryptionRequest>(
  {
    reference: {
      type: String,
      unique: true,
      trim: true,
      required: true,
    },

    pairKey: {
      type: String,
      required: true,
    },

    pairs: {
      type: [EncryptionPairSchema],
      required: true,
      validate: {
        validator: (pairs: IEncryptionPair[]) => pairs.length === 2,
        message: "An encryption request must contain exactly two pairs.",
      },
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "USD",
      required: true,
      uppercase: true,
    },

    payment: {
      type: PaymentSchema,
      required: true,
      default: () => ({}),
    },

    encryption: {
      type: EncryptionSchema,
      required: true,
      default: () => ({}),
    },

    status: {
      type: String,
      enum: [
        "pending_payment",
        "payment_verified",
        "processing",
        "completed",
        "expired",
        "cancelled",
        "failed",
      ],
      default: "pending_payment",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// ... after schema definition, before model export

EncryptionRequestSchema.index({ pairKey: 1 }, {
  unique: true,
  partialFilterExpression: { pairKey: { $type: "string" } },
});

// ✅ Dashboard aggregation indexes
EncryptionRequestSchema.index({ "payment.status": 1, "payment.verifiedAt": 1 });
EncryptionRequestSchema.index({ "payment.verifiedAt": 1 });
EncryptionRequestSchema.index({ status: 1, createdAt: 1 });
EncryptionRequestSchema.index({ createdAt: 1 });
EncryptionRequestSchema.index({ "encryption.status": 1, updatedAt: 1 });
EncryptionRequestSchema.index({ "encryption.status": 1 });

// Automatically generate reference

EncryptionRequestSchema.pre("validate", async function () {
  if (!this.isNew || this.reference) return;

  const year = new Date().getFullYear();

  const counter = await Counter.findOneAndUpdate(
    { name: `EQ-${year}` },
    {
      $inc: { sequence: 1 },
    },
    {
      returnDocument: "after",
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!counter) {
    throw new Error("Failed to generate encryption request reference.");
  }

  this.reference = `TLS-${year}-${String(counter.sequence).padStart(6, "0")}`;
});

EncryptionRequestSchema.index(
  { pairKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      pairKey: { $type: "string" },
    },
  },
);

// Model

const EncryptionRequest: Model<IEncryptionRequest> =
  mongoose.models.EncryptionRequest ||
  mongoose.model<IEncryptionRequest>(
    "EncryptionRequest",
    EncryptionRequestSchema,
  );

export default EncryptionRequest;
