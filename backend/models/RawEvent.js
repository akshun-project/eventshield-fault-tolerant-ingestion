import mongoose from "mongoose";

const rawEventSchema = new mongoose.Schema(
  {
    rawData: {
      type: Object,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processed", "failed", "duplicate", "rejected"],
      default: "pending",
    },
    reason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const RawEvent = mongoose.model("RawEvent", rawEventSchema);

export default RawEvent;