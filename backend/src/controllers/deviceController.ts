import type { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import Device from "../models/device.js";
import Patient from "../models/patient.js";
import crypto from "crypto";

export const assignDeviceToPatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { deviceId } = req.body;
    const user = req.user;

    if (!user) {
      res.status(401).json("unauthenticated request")
      return
    }
    if (typeof deviceId !== "string" || !deviceId.trim()) {
      res.status(400).json("deviceId is required")
      return;
    }
    const trimmedDeviceId = deviceId.trim();
    const patientId = user.userId
    const patientExists = await Patient.findById(patientId);
    if (!patientExists) {
      res.status(404).json("Patient not found")
      return;
    }

    let device = await Device.findOne({ deviceId: trimmedDeviceId });
    if (device && device.patientId && device.patientId.toString() !== patientId) {
      res.status(409).json("Device is assigned to another patient")
      return;
    }
    if (!device) {
      device = new Device({
        deviceId: trimmedDeviceId,
        apiKey: crypto.randomBytes(32).toString("hex"),
      });
    } else if (!device.apiKey) {
      device.apiKey = crypto.randomBytes(32).toString("hex");
    }

    device.patientId = new Types.ObjectId(patientId);
    if (!device.assignedAt) {
      device.assignedAt = new Date();
    }

    await device.save();

    res.status(200).json({
      message: "Device assigned successfully",
      deviceId: device.deviceId,
      apiKey: device.apiKey,
    });
  } catch (error) {
    next(error);
  }
};
