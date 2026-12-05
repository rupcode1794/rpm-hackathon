import type { Request, Response, NextFunction } from "express";
import Patient from "../models/patient.js";
import VitalRecord from "../models/vitalRecord.js";

//POST /api/vitals  → device stores incoming vitals for its assigned patient.
export const addVitals = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { hr, spo2, temp, accMag } = req.body;
  try {
    const device = req.device;
    if (!device) {
      res.status(401).json("Not authenticated");
      return;
    }
    if (!device.patientId) {
      res.status(403).json("Device is not assigned to a patient");
      return;
    }
    if (
      typeof hr !== "number" || !Number.isFinite(hr) || hr < 20 || hr > 250 ||
      typeof spo2 !== "number" || !Number.isFinite(spo2) || spo2 < 50 || spo2 > 100 ||
      typeof temp !== "number" || !Number.isFinite(temp) || temp < 25 || temp > 45 ||
      typeof accMag !== "number" || !Number.isFinite(accMag) || accMag < 0 || accMag > 16
    ) {
      res.status(400).json("Invalid or missing fields");
      return;
    }
    const patientVitals = new VitalRecord({
      patientId: device.patientId,
      hr,
      spo2,
      temp,
      accMag,
    });
    await patientVitals.save();
    res.status(201).json(patientVitals);
  } catch (error) {
    next(error);
  }
};

//GET /api/vitals  → logged-in patient's own vitals, newest first.
export const getVitals = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json("Not authenticated");
      return;
    }
    const patientId = user.userId;

    const rawLimit = req.query.limit;
    let limit = 1000;
    if (typeof rawLimit === "string") {
      const parsed = parseInt(rawLimit, 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        limit = Math.min(parsed, 5000);
      }
    }

    const allVitals = await VitalRecord.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(limit);
    res.status(200).json(allVitals);
  } catch (error) {
    next(error);
  }
};

//GET /api/vitals/ml  → logged-in patient's vitals for ML, oldest first.
export const getVitalsToML = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json("Not authenticated");
      return;
    }
    const patientId = user.userId;

    const patientData = await Patient.findById(patientId);
    if (!patientData) {
      res.status(404).json("Patient not found");
      return;
    }

    const rawLimit = req.query.limit;
    let limit = 5000;
    if (typeof rawLimit === "string") {
      const parsed = parseInt(rawLimit, 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        limit = Math.min(parsed, 5000);
      }
    }

    const allVitalsToML = await VitalRecord.find({ patientId })
      .sort({ createdAt: 1 })
      .limit(limit);
    res.status(200).json(allVitalsToML);
  } catch (error) {
    next(error);
  }
};