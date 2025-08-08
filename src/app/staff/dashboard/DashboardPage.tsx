'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface StudentEntry {
  studentId: string
  name: string
  matric: string
  department: string
  isComplete: boolean
  totalDocuments: number
  approvedDocuments: number
  pendingDocuments: number
  rejectedDocuments: number
  lastActivity: string
}

export default function StaffDashboard() {
  const [students, setStudents] = useState<StudentEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'complete' | 'incomplete' | 'pending'>('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true)

      // Simulate API call with demo data
      

      const res = await fetch('/api/staff/students')
      const data = await res.json()
      setStudents(data)
      setLoading(false)
    }

    fetchStudents()
  }, [])

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.matric.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.department.toLowerCase().includes(searchTerm.toLowerCase())
    
    switch (filter) {
      case 'complete':
        return matchesSearch && student.isComplete
      case 'incomplete':
        return matchesSearch && !student.isComplete
      case 'pending':
        return matchesSearch && student.pendingDocuments > 0
      default:
        return matchesSearch
    }
  })

  const getStatusIcon = (isComplete: boolean, pendingCount: number) => {
    if (isComplete) {
      return (
        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-3 h-3 sm:w-5 sm:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )
    } else if (pendingCount > 0) {
      return (
        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-3 h-3 sm:w-5 sm:h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      )
    } else {
      return (
        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-3 h-3 sm:w-5 sm:h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
      )
    }
  }

  const getStatusBadge = (isComplete: boolean, pendingCount: number) => {
    const baseClasses = "px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium uppercase tracking-wide"
    if (isComplete) {
      return `${baseClasses} bg-green-100 text-green-800`
    } else if (pendingCount > 0) {
      return `${baseClasses} bg-yellow-100 text-yellow-800`
    } else {
      return `${baseClasses} bg-red-100 text-red-800`
    }
  }

  const getStatusText = (isComplete: boolean, pendingCount: number) => {
    if (isComplete) return 'Complete'
    if (pendingCount > 0) return 'Pending Review'
    return 'Needs Attention'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading student data...</p>
        </div>
      </div>
    )
  }

  const totalStudents = students.length
  const completeCount = students.filter(s => s.isComplete).length
  const incompleteCount = students.filter(s => !s.isComplete).length
  const pendingReviewCount = students.filter(s => s.pendingDocuments > 0).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 py-4 sm:py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-green-600 to-emerald-600 rounded-full flex items-center justify-center mb-3 sm:mb-4">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Staff Dashboard</h1>
          <p className="text-gray-600 text-sm sm:text-lg">Review and manage student clearance submissions</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{totalStudents}</div>
            <div className="text-xs sm:text-sm text-gray-600">Total Students</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-green-600 mb-1">{completeCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Complete</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-yellow-600 mb-1">{pendingReviewCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Pending Review</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-red-600 mb-1">{incompleteCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Incomplete</div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Search */}
            <div className="relative flex-1 lg:max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-8 sm:pl-10 pr-3 py-2 sm:py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2 lg:ml-4">
              {[
                { key: 'all', label: 'All', color: 'gray' },
                { key: 'complete', label: 'Complete', color: 'green' },
                { key: 'pending', label: 'Pending', color: 'yellow' },
                { key: 'incomplete', label: 'Incomplete', color: 'red' }
              ].map((filterOption) => (
                <button
                  key={filterOption.key}
                  onClick={() => setFilter(filterOption.key as any)}
                  className={`px-3 py-2 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 flex-shrink-0 ${
                    filter === filterOption.key
                      ? `bg-${filterOption.color}-100 text-${filterOption.color}-800 ring-2 ring-${filterOption.color}-500`
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {filterOption.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Students List */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-100">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Students ({filteredStudents.length})</h2>
            <p className="text-gray-600 text-sm sm:text-base">Manage and review student clearance progress</p>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Students Found</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                {searchTerm || filter !== 'all' 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'No students have submitted documents yet.'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredStudents.map((student) => (
                <div key={student.studentId} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors duration-150">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    {/* Left Section */}
                    <div className="flex items-start space-x-3 sm:space-x-4 flex-1">
                      {/* Student Avatar */}
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-xs sm:text-sm">
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>

                      {/* Student Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 mb-2 space-y-2 sm:space-y-0">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900">{student.name}</h3>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(student.isComplete, student.pendingDocuments)}
                            <span className={getStatusBadge(student.isComplete, student.pendingDocuments)}>
                              {getStatusText(student.isComplete, student.pendingDocuments)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mb-3">
                          <div className="text-xs sm:text-sm text-gray-600">
                            <span className="font-medium">Matric:</span> {student.matric?.toUpperCase()}
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                          <div 
                            className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${(student.approvedDocuments / student.totalDocuments) * 100}%` }}
                          ></div>
                        </div>

                        {/* Document Status Indicators */}
                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs">
                          {student.approvedDocuments > 0 && (
                            <span className="flex items-center text-green-600">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                              {student.approvedDocuments} Approved
                            </span>
                          )}
                          {student.pendingDocuments > 0 && (
                            <span className="flex items-center text-yellow-600">
                              <div className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></div>
                              {student.pendingDocuments} Pending
                            </span>
                          )}
                          {student.rejectedDocuments > 0 && (
                            <span className="flex items-center text-red-600">
                              <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                              {student.rejectedDocuments} Rejected
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="lg:ml-6 w-full lg:w-auto">
                      <Link
                        href={`/staff/students/${student.studentId}`}
                        className="w-full lg:w-auto inline-flex items-center justify-center px-4 py-2 sm:px-6 sm:py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105 active:scale-95"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span className="hidden sm:inline">Review Documents</span>
                        <span className="sm:hidden">Review</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}