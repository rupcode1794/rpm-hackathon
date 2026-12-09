import express from "express";
import {
  getVitals,
  addVitals,
  getVitalsToML,
} from "../controllers/vitalsController.js";
import { protect } from "../middleware/authMiddleware.js";
import { deviceAuth } from "../middleware/deviceMiddleware.js";
import { deviceLimiter } from "../middleware/deviceLimiter.js";

const router = express.Router();

// store incoming vitals (for hardware)
router.post("/", deviceLimiter, deviceAuth, addVitals);
// show vitals (for frontend)
router.get("/", protect, getVitals);
// get vitals for ml (for now, logged-in patient only)
router.get("/ml", protect, getVitalsToML);

export default router;