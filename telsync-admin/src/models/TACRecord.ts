
import mongoose, { Schema, models, model } from "mongoose";

const TACRecordSchema = new Schema(
  {
    tac: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    manufacturer: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const TACRecord = models.TACRecord || model("TACRecord", TACRecordSchema);

export default TACRecord;
