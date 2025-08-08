import { connectToDB } from "@/lib/mongoose";
import StudentDocument from "@/lib/models/StudentDocument";
import { getAuthUser } from "@/lib/auth/getAuthUser";
import { NextResponse } from "next/server";

export async function GET() {
  await connectToDB();
  const userId = await getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const docs = await StudentDocument.find({ studentId: userId }).populate("requirementId");

  const summary = docs.map((doc) => ({
    title: doc.requirementId?.title || "Untitled",
    status: doc.status,
    note: doc.note || "",
  }));

  return NextResponse.json(summary);
}
