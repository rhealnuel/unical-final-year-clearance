import React from 'react'
import { getUserWithRole } from '@/lib/auth/getUserWithRole';
import StaffDashboard from './DashboardPage';

const page = async () => {
      const user = await getUserWithRole();

       if (!user || user?.role !== "SCREENER") {
    // Redirect to login
    return (
      <div className="text-center p-10">
        <p className="text-red-500">Access denied. Staffs only.</p>
      </div>
    );
  }
    
  return (
    <div>
        <StaffDashboard/>
    </div>
  )
}

export default page