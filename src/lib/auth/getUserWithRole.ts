import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectToDB } from "../mongoose";
import User from "../models/User";

const JWT_SECRET = process.env.JWT_SECRET!;

export interface AuthUser {
  _id: string;
  name: string;
  role: "STUDENT" | "SCREENER" | "ADMIN";
  matricOrStaffId: string;
  department?: string ;
    email?: string;
  
}
interface IUser {
  _id: any;
  name: string;
  role: "STUDENT" | "SCREENER" | "ADMIN";
  matricOrStaffId: string;
  department?: string;
  password?: string;
  email?: string;
}
export const getUserWithRole = async (): Promise<AuthUser | null> => {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    await connectToDB();
    const user = await User.findById(decoded.userId).lean<IUser>();

    if (!user) return null;

    const authUser: AuthUser = {
      _id: user._id.toString(),
      name: user.name,
      role: user.role,
      matricOrStaffId: user.matricOrStaffId,
      department: user.department ,
      email: user.email
    };

    return authUser;
  } catch (error) {
    console.error("Failed to get user with role:", error);
    return null;
  }
};
