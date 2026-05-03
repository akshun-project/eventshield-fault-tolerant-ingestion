 import RawEvent from "../models/RawEvent.js";
import ProcessedEvent from "../models/ProcessedEvent.js";
import { normalizeEvent } from "../services/normalizeEvent.js";
import { generateFingerprint } from "../services/dedupeService.js";
import {
  isFailureModeOn,
  toggleFailureMode,
} from "../utils/simulateFailure.js";

export const ingestEvent = async (req, res) => {
  try {
    const incomingData = req.body;

    const rawEvent = await RawEvent.create({
      rawData: incomingData,
      status: "pending",
    });

    const normalized = normalizeEvent(incomingData);

    if (!normalized) {
      rawEvent.status = "rejected";
      rawEvent.reason = "Malformed amount or timestamp";
      await rawEvent.save();

      return res.status(400).json({
        success: false,
        message: "Invalid event data",
      });
    }

    if (isFailureModeOn()) {
      rawEvent.status = "failed";
      rawEvent.reason = "Simulated database failure";
      await rawEvent.save();

      return res.status(500).json({
        success: false,
        message: "Database failure simulated",
      });
    }

    const fingerprint = generateFingerprint(normalized);

    const existingEvent = await ProcessedEvent.findOne({ fingerprint });

    if (existingEvent) {
      rawEvent.status = "duplicate";
      rawEvent.reason = "Duplicate event detected";
      await rawEvent.save();

      return res.status(200).json({
        success: false,
        message: "Duplicate event skipped",
      });
    }

    await ProcessedEvent.create({
      ...normalized,
      fingerprint,
    });

    rawEvent.status = "processed";
    rawEvent.reason = "Successfully normalized and committed";
    await rawEvent.save();

    return res.status(201).json({
      success: true,
      message: "Event processed successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getAllEvents = async (req, res) => {
  try {
    const rawEvents = await RawEvent.find().sort({ createdAt: -1 });
    const processedEvents = await ProcessedEvent.find().sort({ createdAt: -1 });

    return res.status(200).json({
      rawEvents,
      processedEvents,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed fetching events" });
  }
};

export const getAggregatedStats = async (req, res) => {
  try {
    const processed = await ProcessedEvent.find();

    const totalProcessed = processed.length;
    const totalAmount = processed.reduce((sum, item) => sum + item.amount, 0);

    const clientBreakdown = {};

    processed.forEach((item) => {
      if (!clientBreakdown[item.client_id]) {
        clientBreakdown[item.client_id] = 0;
      }
      clientBreakdown[item.client_id] += item.amount;
    });

    return res.status(200).json({
      totalProcessed,
      totalAmount,
      clientBreakdown,
    });
  } catch (error) {
    return res.status(500).json({ message: "Aggregation failed" });
  }
};

export const setFailureToggle = (req, res) => {
  const { enabled } = req.body;
  toggleFailureMode(enabled);

  return res.status(200).json({
    message: `Failure mode ${enabled ? "enabled" : "disabled"}`,
  });
};

export const clearAllData = async (req, res) => {
  try {
    await RawEvent.deleteMany({});
    await ProcessedEvent.deleteMany({});

    return res.status(200).json({
      message: "All demo event data cleared successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to clear data",
    });
  }
};