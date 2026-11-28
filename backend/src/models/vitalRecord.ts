import mongoose from "mongoose";
import type { IVital } from "../types/vitalRecordType.js";
const vitalSchema = new mongoose.Schema<IVital>({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Patient",
  },
  createdAt: { type: Date, default: Date.now, index: true },
  hr: { type: Number, required: true },
  spo2: { type: Number, required: true },
  temp: { type: Number, required: true },
  accMag: { type: Number, required: true },
});
vitalSchema.index({ patientId: 1, createdAt: -1 });

const VitalRecord = mongoose.model<IVital>("VitalRecord", vitalSchema);

export default VitalRecord;
