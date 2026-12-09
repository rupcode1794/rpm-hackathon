import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import MLResult from "../models/mlResult.js";

const MAX_GRAPH_BYTES = 100 * 1024;

// POST /api/ml →  Store ml result
// the sender and its authentication are undecided
export const createMLResult = async (req: Request, res: Response, next: NextFunction): Promise<void> => {

  try {
    const user = req.user;
    if (!user) {
      res.status(401).json("Not authenticated");
      return;
    }
    if (!mongoose.isObjectIdOrHexString(user.userId)) {
      res.status(401).json("Invalid user ID");
      return;
    }
    const patientId = new mongoose.Types.ObjectId(user.userId);
    const {
      windowTime,
      features,
      anomalyScore,
      isAnomaly,
      graph
    } = req.body;

    const window_Time =
      typeof windowTime === "string" || typeof windowTime === "number"
        ? new Date(windowTime) : null;

    if (
      !window_Time || Number.isNaN(window_Time.getTime()) ||
      typeof features !== "object" || Array.isArray(features) || !features ||
      typeof anomalyScore !== "number" || !Number.isFinite(anomalyScore) ||
      typeof isAnomaly !== "boolean" ||
      graph !== undefined &&
      graph !== null &&
      (typeof graph !== "object" || Array.isArray(graph))
    ) {
      res.status(400).json("Invalid or Missing required fields");
      return;
    }
    if (graph !== undefined && graph !== null) {
      const graphJson = JSON.stringify(graph);

      if (
        graphJson === undefined ||
        Buffer.byteLength(graphJson, "utf8") > MAX_GRAPH_BYTES
      ) {
        res.status(400).json("graph is too large");
        return;
      }
    }
    const addMlResult = {
      patientId,
      windowTime: window_Time,
      features,
      anomalyScore,
      isAnomaly,
      graph
    };

    const mlData = new MLResult(addMlResult);
    await mlData.save();
    res.status(201).json(mlData);
  } catch (error) {
    next(error);
  }
};

// GET /api/ml →  Fetch ml graph for frontend
export const getMlResult = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json("Not authenticated");
      return;
    }
    if (!mongoose.isObjectIdOrHexString(user.userId)) {
      res.status(401).json("Invalid user ID");
      return;
    }
    const patientId = new mongoose.Types.ObjectId(user.userId);
    const rawLimit = req.query.limit;
    let limit = 200;
    if (typeof rawLimit === "string") {
      const parsed = parseInt(rawLimit, 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        limit = Math.min(parsed, 1000);
      }
    }
    const allMlResult = await MLResult.find({ patientId })
      .sort({ windowTime: -1 })
      .limit(limit);
    res.status(200).json(allMlResult);
  } catch (error) {
    next(error);
  }
};
