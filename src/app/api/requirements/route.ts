import { connectToDB } from "@/lib/mongoose";
import DocumentRequirement from "@/lib/models/DocumentRequirement";
import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/getAuthUser";

export async function POST(req: NextRequest) {
  await connectToDB();
  const userId = await getAuthUser();

  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { title, department, acceptedFileType } = body;

  const doc = await DocumentRequirement.create({
    title,
    department,
    acceptedFileType,
    createdBy: userId,
  });

  return NextResponse.json({ message: "Requirement created", doc });
}

export async function GET(req: NextRequest) {
  await connectToDB();

  const department = req.nextUrl.searchParams.get("department");

  const requirements = department
    ? await DocumentRequirement.find({ department })
    : await DocumentRequirement.find();

  return NextResponse.json(requirements);
}
