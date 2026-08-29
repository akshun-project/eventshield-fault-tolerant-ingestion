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

    try {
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
    } catch (processError) {
      if (processError.code === 11000) {
        // MongoDB duplicate key error: fingerprint already exists
        // This handles concurrent requests safely—only one ProcessedEvent is created
        rawEvent.status = "duplicate";
        rawEvent.reason = "Duplicate event detected";

        try {
          await rawEvent.save();
        } catch (updateError) {
          // If we cannot mark as duplicate, database may be compromised; log but proceed
          console.error("Failed to mark RawEvent as duplicate:", updateError);
        }

        return res.status(200).json({
          success: false,
          message: "Duplicate event skipped",
        });
      }

      // Non-duplicate database error: attempt to mark RawEvent as failed
      console.log("ProcessedEvent.create failed:", processError);

      rawEvent.status = "failed";
      rawEvent.reason = `Database error during write: ${processError.message || "Unknown error"}`;

      try {
        await rawEvent.save();
      } catch (updateError) {
        // If database is unavailable, we cannot update RawEvent status.
        // Log the failure but still return error to client.
        console.error(
          "Failed to mark RawEvent as failed (database may be unavailable):",
          updateError
        );
      }

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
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
    
    const { client, from, to, startTime, endTime } = req.query;

   
    const filter = {};

    // Add client filter if provided
    if (client) {
      filter.client_id = client;
    }

    // Handle time range filtering
    let fromDate = null;
    let toDate = null;

    // Extract start date (support both "from" and "startTime" parameter names)
    if (from || startTime) {
      const dateString = from || startTime;
      fromDate = new Date(dateString);
      if (isNaN(fromDate.getTime())) {
        return res.status(400).json({
          message: `Invalid date format for 'from'/'startTime': ${dateString}. Use ISO format like 2024-01-01.`,
        });
      }
    }

    // Extract end date (support both "to" and "endTime" parameter names)
    if (to || endTime) {
      const dateString = to || endTime;
      toDate = new Date(dateString);
      if (isNaN(toDate.getTime())) {
        return res.status(400).json({
          message: `Invalid date format for 'to'/'endTime': ${dateString}. Use ISO format like 2024-01-01.`,
        });
      }
    }

    // Validate that from is not later than to
    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({
        message: `Invalid date range: 'from'/'startTime' (${fromDate.toISOString()}) cannot be later than 'to'/'endTime' (${toDate.toISOString()}).`,
      });
    }

    // Build timestamp filter
    if (fromDate || toDate) {
      filter.timestamp = {};
      if (fromDate) {
        filter.timestamp.$gte = fromDate;
      }
      if (toDate) {
        filter.timestamp.$lte = toDate;
      }
    }

    // Query ProcessedEvent with filter
    const processed = await ProcessedEvent.find(filter);

    // Calculate aggregates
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