import type { Types } from "mongoose";

export interface IDevice {
    deviceId: string,
    apiKey: string,
    patientId: Types.ObjectId | null,
    assignedAt: Date | null
}