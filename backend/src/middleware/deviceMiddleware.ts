import Device from "../models/device.js";
import type { Request, Response, NextFunction } from "express";

export const deviceAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const deviceId = req.headers["x-device-id"];
    const apiKey = req.headers["x-api-key"];

    if (typeof deviceId !== "string" || typeof apiKey !== "string") {
      res.status(401).json({ message: "Device authentication headers missing" });
      return;
    }


    const device = await Device.findOne({ deviceId, apiKey });

    if (!device) {
      res.status(401).json({ message: "Invalid device credentials" });
      return;
    }

    if(!device.patientId){
      res.status(403).json({message: "Patient is not assigned to a Device"});
      return;
    }

    req.device = device;
    next();
  } catch (error) {
    next(error);
  }
};
