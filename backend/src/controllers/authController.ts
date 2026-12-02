import type { Request, Response, NextFunction } from "express";
import { hashPassword, comparePassword } from "../utils/hash.js";
import Patient from "../models/patient.js";
import Device from "../models/device.js";
import generateToken from "../utils/generateToken.js";

const isPositiveNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v > 0;

export const registerPatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const {
    name,
    contactPhone,
    location,
    description,
    patientAge,
    height,
    weight,
    password,
  } = req.body;
  try {
    if (
      typeof name !== "string" || !name.trim() ||
      typeof contactPhone !== "string" || !contactPhone.trim() ||
      typeof location !== "string" || !location.trim() ||
      typeof description !== "string" || !description.trim() ||
      !isPositiveNumber(patientAge) || patientAge > 120 ||
      !isPositiveNumber(height) ||
      !isPositiveNumber(weight) ||
      typeof password !== "string" || !password
    ) {
      res.status(400).json("Missing required fields");
      return;
    }
    const trimmedContactPhone = contactPhone.trim();

    const patientExists = await Patient.findOne({
      contactPhone: trimmedContactPhone,
    });
    if (patientExists) {
      res.status(409).json("Patient already exists")
      return;
    }

    const hashedPassword = await hashPassword(password);

    const patient = new Patient({
      name: name.trim(),
      contactPhone: trimmedContactPhone,
      location: location.trim(),
      description: description.trim(),
      patientAge,
      height,
      weight,
      password: hashedPassword,
    });
    await patient.save();
    generateToken(res, patient._id.toString());
    res.status(201).json(patient);

  } catch (error) {
    next(error);
  }
};

export const loginPatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { contactPhone, password } = req.body;
  try {
    if (
      typeof contactPhone !== "string" || !contactPhone.trim() ||
      typeof password !== "string" || !password) {
      res.status(400).json("Missing required fields");
      return;
    }

    const loggedPatient = await Patient.findOne({
      contactPhone: contactPhone.trim(),
    }).select("+password");
    if (!loggedPatient) {
      res.status(401).json("Invalid credentials")
      return;
    }
    const matchedPassword = await comparePassword(
      password,
      loggedPatient.password
    );
    if (!matchedPassword) {
      res.status(401).json("Invalid credentials")
      return;
    }
    generateToken(res, loggedPatient._id.toString());
    res.status(200).json(loggedPatient);
  } catch (error) {
    next(error);
  }
};

export const logoutPatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user && req.user.userId) {
      await Device.updateMany(
        { patientId: req.user.userId },
        { patientId: null, assignedAt: null }
      );
    }

    res.cookie("jwt", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      expires: new Date(0),
    });
    res.status(200).json({ message: "Patient logged out successfully" });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json("Not authenticated")
      return;
    }
    const getPatientId = user.userId;
    const gotPatient = await Patient.findById(getPatientId);
    if (!gotPatient) {
      res.status(401).json("Patient not found")
      return;
    }
    res.status(200).json(gotPatient);
  } catch (error) {
    next(error);
  }
};
