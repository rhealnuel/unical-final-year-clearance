import React from 'react'
import StudentDashboard from './RequirementPage'
import { getUserWithRole } from '@/lib/auth/getUserWithRole';

const page = async() => {
        const user = await getUserWithRole();
  
  if (!user || user?.role !== "STUDENT") {
    // Redirect to login
    return (
      <div className="text-center p-10">
        <p className="text-red-500">Access denied. Students only.</p>
      </div>
    );
  }
  return (
    <div>
      <StudentDashboard user={user}/>
    </div>
  )
}

export default page