'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

interface Requirement {
  _id: string
  title: string
  acceptedFileType: 'PDF' | 'IMAGE'
}

interface User {
  _id: string;
  name: string;
  role: 'STUDENT' | 'SCREENER' | 'ADMIN';
  matricOrStaffId: string;
  department?: string;
}

interface Props {
  user: User | null
}

interface Upload {
  _id: string
  requirementId: { _id: string; title: string }
  fileUrl: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  note?: string
}

export default function StudentDashboard({ user }: Props) {
  const [requirements, setRequirements] = useState<Requirement[]>([])
  const [uploads, setUploads] = useState<Upload[]>([])
  const [selectedFiles, setSelectedFiles] = useState<{ [key: string]: File | null }>({})
  const [loading, setLoading] = useState(false)
  const [uploadingItems, setUploadingItems] = useState<Set<string>>(new Set())
  const [initialLoading, setInitialLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.department) {
        setInitialLoading(false)
        return
      }

      setInitialLoading(true)
      
      try {
        const [reqRes, uploadRes] = await Promise.all([
          fetch(`/api/requirements?department=${user.department}`),
          fetch('/api/uploads')
        ])

        if (reqRes.ok) {
          const reqData = await reqRes.json()
          setRequirements(reqData)
        }

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json()
          setUploads(uploadData)
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
        toast.error('Failed to load dashboard data')
      } finally {
        setInitialLoading(false)
      }
    }

    fetchData()
  }, [user?.department])

  const getUpload = (requirementId: string) => {
    return uploads.find((u) => u.requirementId._id === requirementId)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, reqId: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    const isPDF = file.type === 'application/pdf'
    const isImage = file.type.startsWith('image/')
    const maxSize = 10 * 1024 * 1024 // 10MB

    if (!isPDF && !isImage) {
      toast.error('Only PDF or image files are allowed')
      return
    }

    if (file.size > maxSize) {
      toast.error('File size exceeds 10MB')
      return
    }

    setSelectedFiles((prev) => ({ ...prev, [reqId]: file }))
  }

const handleUpload = async (requirementId: string) => {
  const file = selectedFiles[requirementId]
  if (!file) {
    toast.error('Please select a file')
    return
  }

  setUploadingItems(prev => new Set([...prev, requirementId]))
  setLoading(true)

  try {
    // 1. Upload to Vercel Blob
    const form = new FormData()
    form.append('file', file)

    const uploadRes = await fetch('/api/upload', {
      method: 'POST',
      body: form,
    })

    if (!uploadRes.ok) {
      const errorData = await uploadRes.json()
      throw new Error(errorData.error || 'Failed to upload file')
    }

    const uploaded = await uploadRes.json()
    const fileUrl = uploaded.url // Vercel Blob uses 'url' (same as secure_url)

    // 2. Send to backend
    const saveRes = await fetch('/api/uploads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requirementId, fileUrl }),
    })

    if (!saveRes.ok) {
      const saveError = await saveRes.json()
      throw new Error(saveError.error || 'Failed to save upload')
    }

    // 3. Refresh uploads
    const refreshRes = await fetch('/api/uploads')
    if (refreshRes.ok) {
      const updated = await refreshRes.json()
      setUploads(updated)
    }

    // Clear selected file
    setSelectedFiles(prev => ({ ...prev, [requirementId]: null }))
    
    toast.success('Upload successful')
  } catch (error) {
    console.error('Upload error:', error)
    toast.error(error instanceof Error ? error.message : 'Upload failed. Please try again.')
  } finally {
    setUploadingItems(prev => {
      const newSet = new Set(prev)
      newSet.delete(requirementId)
      return newSet
    })
    setLoading(false)
  }
}

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )
      case 'REJECTED':
        return (
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 sm:w-4 sm:h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        )
      case 'PENDING':
        return (
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-yellow-100 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium uppercase tracking-wide"
    switch (status) {
      case 'APPROVED':
        return `${baseClasses} bg-green-100 text-green-800`
      case 'REJECTED':
        return `${baseClasses} bg-red-100 text-red-800`
      case 'PENDING':
        return `${baseClasses} bg-yellow-100 text-yellow-800`
      default:
        return baseClasses
    }
  }

  const getFileTypeIcon = (fileType: string) => {
    if (fileType === 'PDF') {
      return (
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
      )
    }
    return (
      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    )
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 text-sm sm:text-base">You need to be logged in to access the dashboard.</p>
        </div>
      </div>
    )
  }

  const approvedCount = uploads.filter(u => u.status === 'APPROVED').length
  const pendingCount = uploads.filter(u => u.status === 'PENDING').length
  const rejectedCount = uploads.filter(u => u.status === 'REJECTED').length
  const totalRequirements = requirements.length
  const completionRate = totalRequirements > 0 ? Math.round((approvedCount / totalRequirements) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-4 sm:py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mb-3 sm:mb-4">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Student Dashboard</h1>
          <p className="text-gray-600 text-sm sm:text-lg">Manage your clearance documents and track submission progress</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-blue-600 mb-1">{totalRequirements}</div>
            <div className="text-xs sm:text-sm text-gray-600">Total Requirements</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-green-600 mb-1">{approvedCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Approved</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-yellow-600 mb-1">{pendingCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Pending Review</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-red-600 mb-1">{rejectedCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Need Revision</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 space-y-1 sm:space-y-0">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Completion Progress</h3>
            <span className="text-sm font-medium text-gray-600">{completionRate}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3">
            <div 
              className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 sm:h-3 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </div>

        {/* Requirements List */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-100">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Clearance Requirements</h2>
            <p className="text-gray-600 text-sm sm:text-base">Upload and manage your required documents</p>
          </div>
          
          {requirements.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Requirements Found</h3>
              <p className="text-gray-600 text-sm sm:text-base">There are currently no clearance requirements for your department.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {requirements.map((req) => {
                const uploaded = getUpload(req._id)
                const isUploading = uploadingItems.has(req._id)
                const hasSelectedFile = selectedFiles[req._id]
                
                return (
                  <div key={req._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors duration-150">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between space-y-4 lg:space-y-0">
                      {/* Left Section */}
                      <div className="flex items-start space-x-3 sm:space-x-4 flex-1">
                        {getFileTypeIcon(req.acceptedFileType)}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
                            {req.title}
                          </h3>
                          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-1 sm:space-y-0 mb-3">
                            <span className="text-xs sm:text-sm text-gray-500">
                              Accepts: {req.acceptedFileType === 'PDF' ? 'PDF Documents' : 'Image Files'}
                            </span>
                            <span className="text-xs text-gray-400">Max 10MB</span>
                          </div>
                          
                          {/* Status Display */}
                          {uploaded && (
                            <div className="flex items-center space-x-2 sm:space-x-3 mb-3">
                              {getStatusIcon(uploaded.status)}
                              <span className={getStatusBadge(uploaded.status)}>
                                {uploaded.status}
                              </span>
                            </div>
                          )}
                          
                          {/* Rejection Note */}
                          {uploaded?.note && uploaded?.status === "REJECTED" && (
                            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                              <div className="flex items-start">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                                <div>
                                  <p className="text-xs sm:text-sm font-medium text-red-800">Revision Required</p>
                                  <p className="text-xs sm:text-sm text-red-700 mt-1">{uploaded.note}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Section - Upload Controls */}
                      <div className="flex flex-col space-y-3 lg:ml-6 lg:items-end w-full lg:w-auto">
                        {/* File Input */}
                        {uploaded?.status !== "APPROVED" && (
                          <div className="relative w-full lg:w-auto">
                            <input
                              type="file"
                              accept={req.acceptedFileType === 'PDF' ? 'application/pdf' : 'image/*'}
                              onChange={(e) => handleFileChange(e, req._id)}
                              className="sr-only"
                              id={`file-${req._id}`}
                            />
                            <label
                              htmlFor={`file-${req._id}`}
                              className="cursor-pointer inline-flex items-center justify-center w-full lg:w-auto px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 rounded-lg shadow-sm text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
                            >
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                              </svg>
                              Choose File
                            </label>
                          </div>
                        )}

                        {/* Selected File Display */}
                        {hasSelectedFile && (
                          <div className="text-xs text-gray-600 max-w-full lg:max-w-32 truncate">
                            {hasSelectedFile.name}
                          </div>
                        )}

                        {/* Upload Button */}
                        <button
                          onClick={() => handleUpload(req._id)}
                          disabled={!hasSelectedFile || isUploading}
                          className="w-full lg:w-auto inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-95"
                        >
                          {isUploading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Uploading...
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                              </svg>
                              {uploaded ? 'Re-upload' : 'Upload'}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">View Summary</h3>
            <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">Check your complete clearance status</p>
            <Link href={"/student/clearance-summary"} className="inline-block w-full sm:w-auto bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-200 text-sm">
              Go to Summary
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Need Help?</h3>
            <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">Get support with document requirements</p>
            <button className="inline-block w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200 text-sm">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}