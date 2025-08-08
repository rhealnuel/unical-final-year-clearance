// lib/models/DocumentRequirement.ts
import mongoose, { Schema, Document, models } from "mongoose";

export interface IDocumentRequirement extends Document {
  title: string;
  _id: string;
  department: string;
  acceptedFileType: "PDF" | "IMAGE";
  isRequired: boolean;
  createdBy: mongoose.Types.ObjectId;
}

const DocumentRequirementSchema = new Schema<IDocumentRequirement>({
  title: { type: String, required: true },
  department: { type: String, required: true },
  acceptedFileType: { type: String, enum: ["PDF", "IMAGE"], required: true },
  isRequired: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
});

export default models.DocumentRequirement ||
  mongoose.model<IDocumentRequirement>(
    "DocumentRequirement",
    DocumentRequirementSchema
  );
