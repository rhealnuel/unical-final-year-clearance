import mongoose, { Schema, Document, models } from "mongoose";

export type UserRole = "STUDENT" | "SCREENER" | "ADMIN";

export interface IUser extends Document {
  name: string;
  role: UserRole;
  department?: string;
  matricOrStaffId: string; // Matric number or Staff ID
  password: string;
  email?: string; // <-- added
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  role: {
    type: String,
    enum: ["STUDENT", "SCREENER", "ADMIN"],
    required: true,
  },
  department: { type: String },
  matricOrStaffId: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
  },
});

export default models.User || mongoose.model<IUser>("User", UserSchema);
