import mongoose from "mongoose";
import type { IDevice } from "../types/deviceType.js";

const deviceSchema = new mongoose.Schema<IDevice>({
  deviceId: {
    type: String,
    required: true,
    unique: true,
  },

  apiKey: {
    type: String,
    required: true,
  },

  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    default: null,
    index: true
  },

  assignedAt: {
    type: Date,
    default: null,
  },
});
deviceSchema.index({ deviceId: 1, apiKey: 1 });

const Device = mongoose.model<IDevice>("Device", deviceSchema);
export default Device;
