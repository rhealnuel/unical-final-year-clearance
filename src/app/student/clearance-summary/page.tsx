// app/student/clearance-summary/page.tsx
import { getUserWithRole } from "@/lib/auth/getUserWithRole";
import ClearanceSummaryClient from "./ClearanceSummaryClient"; // UI moved here

export default async function ClearanceSummaryPage() {
  const user = await getUserWithRole();

  if (!user || user?.role !== "STUDENT") {
    // Redirect to login
    return (
      <div className="text-center p-10">
        <p className="text-red-500">Access denied. Students only.</p>
      </div>
    );
  }

  return <ClearanceSummaryClient />;
}
