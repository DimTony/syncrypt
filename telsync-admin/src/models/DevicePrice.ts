
import mongoose, { Schema, models, model } from "mongoose";

const DevicePriceSchema = new Schema(
  {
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
    currency: {
      type: String,
      default: "USD",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique manufacturer + model
DevicePriceSchema.index(
  { manufacturer: 1, model: 1 },
  { unique: true }
);

// Filter active devices
DevicePriceSchema.index({ isActive: 1 });

const DevicePrice =
  models.DevicePrice || model("DevicePrice", DevicePriceSchema);

export default DevicePrice;
