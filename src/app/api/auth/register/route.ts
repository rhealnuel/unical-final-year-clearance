import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/mongoose";
import User from "@/lib/models/User";
import { hashPassword } from "@/lib/utils/auth";

export async function POST(req: Request) {
  await connectToDB();
  const body = await req.json();

  const { name, role, department, matricOrStaffId, password, email } = body;

  // Validate required fields
  if (!name || !role || !matricOrStaffId || !password || !email) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  // Validate email format
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
  }

  // Check if user already exists (by matric/staff ID OR email)
  const existing = await User.findOne({
    $or: [{ matricOrStaffId }, { email }],
  });

  if (existing) {
    return NextResponse.json({ error: "User already exists" }, { status: 400 });
  }

  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    name,
    role,
    department: department || undefined,
    matricOrStaffId,
    email: email.trim().toLowerCase(),
    password: hashedPassword,
  });

  return NextResponse.json({
    message: "Registered successfully",
    user,
  });
}
