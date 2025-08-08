// lib/models/StudentDocument.ts
import mongoose, { Schema, Document, models } from "mongoose";

export interface IStudentDocument extends Document {
  studentId: mongoose.Types.ObjectId;
  requirementId: mongoose.Types.ObjectId;
  fileUrl: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  note?: string;
}

const StudentDocumentSchema = new Schema<IStudentDocument>({
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  requirementId: { type: Schema.Types.ObjectId, ref: "DocumentRequirement", required: true },
  fileUrl: { type: String, required: true },
  status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
  note: { type: String },
});

export default models.StudentDocument ||
  mongoose.model<IStudentDocument>("StudentDocument", StudentDocumentSchema);
