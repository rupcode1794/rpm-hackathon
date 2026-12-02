import mongoose from "mongoose";
import type { IPatient } from "../types/patientType.js";

const patientSchema = new mongoose.Schema<IPatient>({
    name: { type: String, required: true },
    contactPhone: { type: String, required: true, unique: true },
    location: { type: String, required: true },
    description: { type: String },
    patientAge: { type: Number, required: true },
    height: { type: Number, required: true },
    weight: { type: Number, required: true },
    password: { type: String, required: true, select: false },
    createdAt: { type: Date, default: Date.now },
},
    {
        toJSON: {
            transform: (_doc, ret: Record<string, unknown>) => {
                delete ret.password;
                return ret
            },
        },
    });
const Patient = mongoose.model<IPatient>('Patient', patientSchema);

export default Patient; 