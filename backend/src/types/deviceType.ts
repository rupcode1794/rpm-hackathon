import type { Types } from "mongoose";

export interface IDevice {
    deviceId: string,
    apiKey: string,
    patientId: Types.ObjectId,
    assignedAt?: Date
}