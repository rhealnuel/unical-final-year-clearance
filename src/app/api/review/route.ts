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

  const updated = await StudentDocument.findByIdAndUpdate(
    documentId,
    { status, note },
    { new: true }
  )
    .populate("studentId")
    .populate("requirementId");

  if (!updated) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const student: any = updated.studentId;
  if (!student || !student.email) {
    return NextResponse.json({ error: "Student email not found" }, { status: 400 });
  }

  const requirement: any = updated.requirementId;
  const docTitle =
    requirement?.title ||
    requirement?.name ||
    updated.title ||
    "Your Clearance Document";

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const isApproved = String(status).toUpperCase() === "APPROVED";
  const subject = isApproved
    ? `Approved: ${docTitle}`
    : `Rejected: ${docTitle}`;

  const statusColor = isApproved ? "#16a34a" : "#dc2626";
  const statusBg = isApproved ? "#dcfce7" : "#fee2e2";
  const buttonBg = "#2563eb";
  const appUrl = process.env.APP_URL || "";
  const viewUrl = `${appUrl}/student/documents`;

  const htmlMessage = `
  <html>
  <head>
    <link href="https://fonts.googleapis.com/css2?family=Saira:wght@400;600;700&display=swap" rel="stylesheet" />
    <style>
      body { font-family: 'Saira', sans-serif; }
    </style>
  </head>
  <body style="background:#f6f7fb;padding:24px;font-family:'Saira',sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,0.06)">
      <tr>
        <td style="padding:24px 28px;border-bottom:1px solid #f0f1f5;">
          <div style="font-size:18px;font-weight:700;color:#111827;">University Clearance Team</div>
          <div style="font-size:12px;color:#6b7280;margin-top:6px;">Notification from Clearance Office</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <div style="font-size:14px;color:#111827;margin-bottom:16px;">Dear ${student.name || "Student"},</div>

          <div style="display:inline-block;padding:6px 10px;border-radius:999px;background:${statusBg};color:${statusColor};font-weight:600;font-size:12px;letter-spacing:.2px;margin-bottom:16px;">
            ${isApproved ? "APPROVED" : "REJECTED"}
          </div>

          <div style="font-size:16px;color:#111827;font-weight:700;margin-bottom:6px;">
            ${docTitle}
          </div>
          <div style="font-size:14px;color:#374151;margin-bottom:18px;line-height:1.6;">
            Your document titled <strong>${docTitle}</strong> has been <strong style="color:${statusColor}">${isApproved ? "approved" : "rejected"}</strong>.
          </div>

          ${
            note
              ? `<div style="border:1px solid #e5e7eb;background:#f9fafb;border-radius:10px;padding:14px 16px;margin-bottom:20px;">
                  <div style="font-size:12px;color:#6b7280;margin-bottom:6px;font-weight:600;">Reviewer Note</div>
                  <div style="font-size:14px;color:#111827;white-space:pre-wrap;">${note}</div>
                </div>`
              : ""
          }

          <a href="${viewUrl}" style="display:inline-block;text-decoration:none;background:${buttonBg};color:#fff;padding:10px 16px;border-radius:10px;font-weight:600;font-size:14px;">
            View in Portal
          </a>

          <div style="font-size:12px;color:#6b7280;margin-top:16px;">
            If the button doesn’t work, copy and paste this URL into your browser:<br/>
            <span style="color:#2563eb;word-break:break-all;">${viewUrl}</span>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 28px;border-top:1px solid #f0f1f5;">
          <div style="font-size:12px;color:#6b7280;">
            Regards,<br/>University Clearance Team
          </div>
        </td>
      </tr>
    </table>
    <div style="text-align:center;color:#9ca3af;font-size:11px;margin-top:14px;">
      This is an automated message. Please do not reply.
    </div>
  </body>
  </html>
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

