import type { Request, Response, NextFunction } from "express";
import Patient from "../models/patient.js";

//GET /api/patients → get all patients(Admin)
export const getPatients = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const allPatients = await Patient.find();
    res.status(200).json(allPatients);
  } catch (error) {
    next(error);
  }
};

//GET /api/patients/:id → get a single patient
export const getPatient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id;
    const onePatient = await Patient.findById(id);
    if (!onePatient) {
      res.status(404).json(`A patient with ${id} was not found`)
      return;
    }
    res.status(200).json(onePatient);
  } catch (error) {
    next(error);
  }
};
