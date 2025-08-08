// lib/models/ClearanceSummary.ts
import mongoose, { Schema, Document, models } from "mongoose";

export interface IClearanceSummary extends Document {
  studentId: mongoose.Types.ObjectId;
  department: string;
  status: "INCOMPLETE" | "PENDING" | "APPROVED" | "REJECTED";
  updatedAt: Date;
}

const ClearanceSummarySchema = new Schema<IClearanceSummary>({
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  department: { type: String, required: true },
  status: {
    type: String,
    enum: ["INCOMPLETE", "PENDING", "APPROVED", "REJECTED"],
    default: "INCOMPLETE",
  },
  updatedAt: { type: Date, default: Date.now },
});

export default models.ClearanceSummary ||
  mongoose.model<IClearanceSummary>("ClearanceSummary", ClearanceSummarySchema);
