import express from "express";
import { createMLResult, getMlResult } from "../controllers/mlController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// TODO: when the ML program is built, replace protect on the POST
// with a shared service key check
router.post("/", protect, createMLResult);
router.get("/", protect, getMlResult);

export default router;