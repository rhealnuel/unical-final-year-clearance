import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/mongoose";
import User from "@/lib/models/User";
import { comparePassword, generateToken } from "@/lib/utils/auth";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  await connectToDB();
  const { matricOrStaffId, password } = await req.json();

  const user = await User.findOne({ matricOrStaffId });
  if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const token = generateToken(user._id.toString());

  (await cookies()).set("token", token, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return NextResponse.json({ message: "Login successful", user });
}
