import { connectToDB } from "@/lib/mongoose";
import User from "@/lib/models/User";
import StudentDocument from "@/lib/models/StudentDocument";
import DocumentRequirement from "@/lib/models/DocumentRequirement";
import { getAuthUser } from "@/lib/auth/getAuthUser";
import { NextResponse } from "next/server";

export async function GET() {
  await connectToDB();
  const staffId = await getAuthUser();
  if (!staffId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const staff = await User.findById(staffId);
  if (!staff || staff.role !== "SCREENER")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const requirements = await DocumentRequirement.find({ department: staff.department });
  const requirementIds = requirements.map((r) => r._id.toString());

  const uploads = await StudentDocument.find({ requirementId: { $in: requirementIds } })
    .populate("studentId");

  const grouped = new Map();
  uploads.forEach((u) => {
    if (!u.studentId) return; // skip null relations
    const sid = u.studentId._id.toString();
    if (!grouped.has(sid)) grouped.set(sid, []);
    grouped.get(sid).push(u);
  });

  const studentList = Array.from(grouped.entries()).map(([studentId, docs]: any) => {
    const firstDoc = docs[0];
    if (!firstDoc.studentId) return null; // skip broken records
    const name = firstDoc.studentId.name;
    const matric = firstDoc.studentId.matricOrStaffId;

    const isComplete = requirementIds.every((rId) =>
      docs.find((d: any) => d.requirementId.toString() === rId)
    );
    return { studentId, name, isComplete, matric };
  }).filter(Boolean);

  return NextResponse.json(studentList);
}