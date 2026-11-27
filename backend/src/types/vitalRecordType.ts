import type { Types } from "mongoose";

export interface IVital {
    patientId: Types.ObjectId,
    createdAt: Date,
    hr: number,
    spo2: number,
    temp: number,
    accMag: number
}