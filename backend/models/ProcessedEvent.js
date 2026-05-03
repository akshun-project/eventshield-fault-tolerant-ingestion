import mongoose from "mongoose";

const processedEventSchema = new mongoose.Schema(
  {
    client_id: String,
    metric: String,
    amount: Number,
    timestamp: Date,
    fingerprint: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

const ProcessedEvent = mongoose.model("ProcessedEvent", processedEventSchema);

export default ProcessedEvent;