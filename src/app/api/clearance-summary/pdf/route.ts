import { NextResponse } from "next/server";
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { connectToDB } from "@/lib/mongoose";
import StudentDocument from "@/lib/models/StudentDocument";
import DocumentRequirement from "@/lib/models/DocumentRequirement";
import User from "@/lib/models/User";
import ClearanceSummary from "@/lib/models/ClearanceSummary";
import { getUserWithRole } from "@/lib/auth/getUserWithRole";
import type { IUser } from "@/lib/models/User";
import type { IDocumentRequirement } from "@/lib/models/DocumentRequirement";
import type { IStudentDocument } from "@/lib/models/StudentDocument";
import type { IClearanceSummary } from "@/lib/models/ClearanceSummary";
import crypto from "crypto";

type PopulatedStudentDocument = Omit<IStudentDocument, 'requirementId' | 'studentId'> & {
  requirementId: IDocumentRequirement;
  studentId: IUser;
};

export async function GET() {
  try {
    await connectToDB();

    const user = await getUserWithRole();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const studentDocuments = await StudentDocument.find({ studentId: user._id })
      .populate<{ requirementId: IDocumentRequirement }>("requirementId")
      .populate<{ studentId: IUser }>("studentId")
      .lean() as unknown as PopulatedStudentDocument[];

    const clearanceSummaries = await ClearanceSummary.find({ studentId: user._id }).lean<IClearanceSummary[]>();
    const allRequirements = await DocumentRequirement.find({ department: user.department }).lean<IDocumentRequirement[]>();

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]);

    // Embed logo
    const jpegImageBytes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/unical-logo.jpeg`).then(res => res.arrayBuffer());
    const jpegImage = await pdfDoc.embedJpg(jpegImageBytes);
    const jpegDims = jpegImage.scale(0.25);
    page.drawImage(jpegImage, {
      x: (595 - jpegDims.width) / 2,
      y: 770,
      width: jpegDims.width,
      height: jpegDims.height,
    });

    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
    let currentY = 740;

    // Heading
    page.drawText("UNIVERSITY OF CALABAR", { x: 180, y: currentY, size: 16, font: boldFont });
    currentY -= 25;
    page.drawText("OFFICIAL STUDENT CLEARANCE DOCUMENT", { x: 170, y: currentY, size: 12, font: boldFont, color: rgb(0.2, 0.2, 0.2) });
    currentY -= 40;

    // Student Info
    page.drawText("STUDENT INFORMATION", { x: 50, y: currentY, size: 12, font: boldFont });
    currentY -= 5;
    page.drawLine({ start: { x: 50, y: currentY }, end: { x: 545, y: currentY }, thickness: 1 });
    currentY -= 20;

    const studentInfo: [string, string][] = [
      ["Full Name:", user.name],
      ["Matric/Staff Number:", user.matricOrStaffId],
      ["Department:", user.department || "Not Specified"],
      ["Certificate Generated:", new Date().toLocaleDateString("en-US")],
    ];

    studentInfo.forEach(([label, value]) => {
      page.drawText(label, { x: 50, y: currentY, size: 11, font: boldFont });
      page.drawText(value, { x: 180, y: currentY, size: 11, font: regularFont });
      currentY -= 18;
    });

    // Unique Certificate ID
    const certId = crypto.createHash("sha256").update(user._id.toString()).digest("hex").slice(0, 12);
    currentY -= 10;
    page.drawText("Certificate ID:", { x: 50, y: currentY, size: 10, font: boldFont });
    page.drawText(certId, { x: 180, y: currentY, size: 10, font: regularFont });
    currentY -= 30;

    // Watermark
   page.drawText("UNICAL OFFICIAL DOCUMENT", {
  x: 100,
  y: 400,
  size: 40,
  font: boldFont,
  color: rgb(0.8, 0.8, 0.8),
  rotate: degrees(45), // ✅ Use degrees() here
  opacity: 0.08,
});
    // Departmental Clearance
    page.drawText("DEPARTMENTAL CLEARANCE STATUS", { x: 50, y: currentY, size: 12, font: boldFont });
    currentY -= 5;
    page.drawLine({ start: { x: 50, y: currentY }, end: { x: 545, y: currentY }, thickness: 1 });
    currentY -= 20;

    const departmentStatus = new Map<string, string>();
    clearanceSummaries.forEach(summary => departmentStatus.set(summary.department, summary.status));

    if (clearanceSummaries.length === 0) {
      const grouped = new Map<string, PopulatedStudentDocument[]>();
      studentDocuments.forEach(doc => {
        const dept = doc.requirementId?.department;
        if (!dept) return;
        if (!grouped.has(dept)) grouped.set(dept, []);
        grouped.get(dept)!.push(doc);
      });

      grouped.forEach((docs, dept) => {
        const approved = docs.filter(d => d.status === "APPROVED").length;
        const total = docs.length;
        const status =
          approved === total ? "APPROVED" :
          docs.some(d => d.status === "REJECTED") ? "REJECTED" :
          docs.some(d => d.status === "PENDING") ? "PENDING" : "INCOMPLETE";
        departmentStatus.set(dept, status);
      });
    }

    departmentStatus.forEach((status, dept) => {
      const color = status === "APPROVED" ? rgb(0, 0.6, 0) :
                    status === "REJECTED" ? rgb(0.7, 0, 0) :
                    rgb(0.7, 0.5, 0);
      page.drawText(`${dept}:`, { x: 50, y: currentY, size: 11, font: boldFont });
      page.drawText(status, { x: 200, y: currentY, size: 11, font: boldFont, color });
      currentY -= 18;
    });

    currentY -= 30;

    // Document status
    page.drawText("DOCUMENT REQUIREMENTS STATUS", { x: 50, y: currentY, size: 12, font: boldFont });
    currentY -= 5;
    page.drawLine({ start: { x: 50, y: currentY }, end: { x: 545, y: currentY }, thickness: 1 });
    currentY -= 20;

    const submittedDocs = new Map<string, PopulatedStudentDocument>();
    studentDocuments.forEach(doc => {
      if (doc.requirementId?._id) submittedDocs.set(doc.requirementId._id.toString(), doc);
    });

    allRequirements.forEach((requirement, i) => {
      if (currentY < 100) return;
      const submitted = submittedDocs.get(requirement._id.toString());
      const status = submitted?.status || "NOT SUBMITTED";
      const color =
        status === "APPROVED" ? rgb(0, 0.6, 0) :
        status === "REJECTED" ? rgb(0.7, 0, 0) :
        status === "PENDING" ? rgb(0.7, 0.5, 0) :
        rgb(0.4, 0.4, 0.4);

      page.drawText(`${i + 1}.`, { x: 50, y: currentY, size: 10, font: regularFont });
      page.drawText(requirement.title.substring(0, 30), { x: 80, y: currentY, size: 10, font: regularFont });
      page.drawText(status, { x: 400, y: currentY, size: 10, font: boldFont, color });

      if (submitted?.note && submitted.status === "REJECTED") {
        currentY -= 12;
        page.drawText(`Note: ${submitted.note}`, {
          x: 80,
          y: currentY,
          size: 9,
          font: italicFont,
          color: rgb(0.5, 0, 0),
        });
      }

      currentY -= 18;
    });

    // Summary
    const total = allRequirements.length;
    const approved = studentDocuments.filter(d => d.status === "APPROVED").length;
    const rejected = studentDocuments.filter(d => d.status === "REJECTED").length;
    const pending = studentDocuments.filter(d => d.status === "PENDING").length;
    const notSubmitted = total - studentDocuments.length;

    const stats: [string, string][] = [
      ["Total Requirements:", `${total}`],
      ["Approved Documents:", `${approved}`],
      ["Pending Documents:", `${pending}`],
      ["Rejected Documents:", `${rejected}`],
      ["Not Submitted:", `${notSubmitted}`],
    ];

    currentY -= 20;
    page.drawText("SUMMARY", { x: 50, y: currentY, size: 12, font: boldFont });
    currentY -= 18;

    stats.forEach(([label, value]) => {
      page.drawText(label, { x: 50, y: currentY, size: 10, font: boldFont });
      page.drawText(value, { x: 200, y: currentY, size: 10, font: regularFont });
      currentY -= 15;
    });

    // Overall Status
    currentY -= 20;
    page.drawText("Status:", { x: 50, y: currentY, size: 11, font: boldFont });
    const statusLabel = approved === total
      ? "FULLY CLEARED"
      : rejected > 0 ? "REJECTED"
      : pending > 0 ? "UNDER REVIEW"
      : "INCOMPLETE";
    page.drawText(statusLabel, {
      x: 150,
      y: currentY,
      size: 12,
      font: boldFont,
      color: approved === total ? rgb(0, 0.6, 0) : rgb(0.7, 0.4, 0),
    });

    // QR Code (Verification Link)
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${process.env.NEXT_PUBLIC_APP_URL}/verify?matric=${user.matricOrStaffId}`;
    const qrImageBuffer = await fetch(qrUrl).then(res => res.arrayBuffer());
    const qrImage = await pdfDoc.embedPng(qrImageBuffer);
    const qrDims = qrImage.scale(0.5);
    page.drawImage(qrImage, {
      x: 460,
      y: 20,
      width: qrDims.width,
      height: qrDims.height,
    });

    // Footer
    currentY -= 50;
    page.drawText("This document is system-generated and does not require a physical signature.", {
      x: 50,
      y: currentY,
      size: 9,
      font: italicFont,
      color: rgb(0.5, 0.5, 0.5),
    });

   const pdfBytes = await pdfDoc.save();
const pdfBuffer = Buffer.from(pdfBytes);

return new NextResponse(pdfBuffer, {
  status: 200,
  headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename=clearance-${user.matricOrStaffId}.pdf`,
  },
});
  } catch (error) {
    console.error("PDF Generation Error:", error);
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 });
  }
}
