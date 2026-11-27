import type { Types } from "mongoose";

export interface IMLFeatures {
    hrMean?: number,
    hrStd?: number,
    spo2Min?: number,
    tempMean?: number,
    accMean?: number

}
export interface IMLResult {
    patientId: Types.ObjectId,
    windowTime: Date,
    features: IMLFeatures,
    anomalyScore: number,
    isAnomaly: boolean,
    graph: Record<string, unknown> | null,
    createdAt: Date
}