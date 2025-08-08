import { connectToDB } from "@/lib/mongoose";
import StudentDocument from "@/lib/models/StudentDocument";
import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth/getAuthUser";

export async function POST(req: NextRequest) {
  await connectToDB();
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { requirementId, fileUrl } = await req.json();

  const doc = await StudentDocument.findOneAndUpdate(
    { studentId: userId, requirementId },
    { fileUrl, status: "PENDING" },
    { upsert: true, new: true }
  );

  return NextResponse.json({ message: "Uploaded successfully", doc });
}

export async function GET() {
  await connectToDB();
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const docs = await StudentDocument.find({ studentId: userId }).populate("requirementId");
  return NextResponse.json(docs);
}
