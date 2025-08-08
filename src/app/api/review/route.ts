import { connectToDB } from "@/lib/mongoose";
import StudentDocument from "@/lib/models/StudentDocument";
import User from "@/lib/models/User"; // to get student email
import { getAuthUser } from "@/lib/auth/getAuthUser";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function GET(req: NextRequest) {
  await connectToDB();
  const userId = getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const studentId = req.nextUrl.searchParams.get("studentId");
  if (!studentId) return NextResponse.json({ error: "Missing studentId" }, { status: 400 });

  const docs = await StudentDocument.find({ studentId }).populate("requirementId");
  return NextResponse.json(docs);
}

export async function POST(req: NextRequest) {
  await connectToDB();
  const userId = getAuthUser();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { documentId, status, note } = await req.json();

  // Update document status
  const updated = await StudentDocument.findByIdAndUpdate(
    documentId,
    { status, note },
    { new: true }
  ).populate("studentId");

  if (!updated) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Fetch student's email
  const student = await User.findById(updated.studentId);
  if (!student || !student.email) {
    return NextResponse.json({ error: "Student email not found" }, { status: 400 });
  }

  // Prepare email transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: Number(process.env.EMAIL_PORT) === 465, // true for 465, false for others
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Email content
  const subject =
    status === "APPROVED"
      ? "Your Clearance Document Has Been Approved"
      : "Your Clearance Document Has Been Rejected";

  const htmlMessage = `
    <p>Dear ${student.name},</p>
    <p>Your document has been <strong>${status}</strong>.</p>
    ${note ? `<p><strong>Note:</strong> ${note}</p>` : ""}
    <p>Please log in to your account to view the full details.</p>
    <p>Regards,<br/>University Clearance Team</p>
  `;

  try {
    await transporter.sendMail({
      from: `"Clearance Office" <${process.env.EMAIL_USER}>`,
      to: student.email,
      subject,
      html: htmlMessage,
    });

    return NextResponse.json({ message: "Updated and email sent", updated });
  } catch (err) {
    console.error("Email sending failed:", err);
    return NextResponse.json({ error: "Update done but email failed" }, { status: 500 });
  }
}
