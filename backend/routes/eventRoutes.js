 import express from "express";
import {
  ingestEvent,
  getAllEvents,
  getAggregatedStats,
  setFailureToggle,
  clearAllData,
} from "../controllers/eventController.js";

const router = express.Router();

router.post("/ingest", ingestEvent);
router.get("/all", getAllEvents);
router.get("/aggregate", getAggregatedStats);
router.post("/toggle-failure", setFailureToggle);
router.delete("/clear", clearAllData);

export default router;