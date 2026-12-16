import mongoose, { Schema, Document, Model } from "mongoose";
import Counter from "./Counter";

export interface IDevice {
  phoneNumber: string;
  imei: string;
  manufacturer: string;
  model: string;
  price: number;
}

export interface IDevicePair extends Document {
  pairId: string;
  devices: IDevice[];
  total: number;
  currency: string;
  status: "pending" | "encrypted" | "expired" | "revoked";
  activatedAt?: Date;
  expiresAt?: Date;
  requestId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DeviceSchema = new Schema<IDevice>(
  {
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    imei: {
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
  },
  { _id: false },
);

const DevicePairSchema = new Schema<IDevicePair>(
  {
    pairId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },

    devices: {
      type: [DeviceSchema],
      required: true,
      validate: {
        validator: (devices: IDevice[]) => devices.length === 2,
        message: "A device pair must contain exactly two devices.",
      },
    },

    status: {
      type: String,
      enum: ["pending", "encrypted", "expired", "revoked"],
      default: "pending",
      required: true,
    },

    activatedAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    requestId: {
      type: Schema.Types.ObjectId,
      ref: "EncryptionRequest",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

DevicePairSchema.pre("validate", async function () {
  if (!this.isNew || this.pairId) return;

  const counter = await Counter.findOneAndUpdate(
    { name: "devicePair" },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  this.pairId = `TLS-EN-${String(counter.sequence).padStart(6, "0")}`;
});

const DevicePair: Model<IDevicePair> =
  mongoose.models.DevicePair ||
  mongoose.model<IDevicePair>("DevicePair", DevicePairSchema);

export default DevicePair;
