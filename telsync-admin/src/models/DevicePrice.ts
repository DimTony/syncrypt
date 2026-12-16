import mongoose, { Schema, models, model } from "mongoose";

const DevicePriceSchema = new Schema(
  {
    manufacturer: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
    price: {
      type: Number, // in cents: 42500 = $425.00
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
  },
);

DevicePriceSchema.index({ manufacturer: 1, model: 1 }, { unique: true });

const DevicePrice =
  models.DevicePrice || model("DevicePrice", DevicePriceSchema);

export default DevicePrice;
