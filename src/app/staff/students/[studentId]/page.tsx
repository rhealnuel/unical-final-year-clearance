import React from 'react'
import { getUserWithRole } from '@/lib/auth/getUserWithRole';
import ReviewStudentPage from './ReviewStudentPage';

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
        <ReviewStudentPage />
    </div>
  )
}

export default page