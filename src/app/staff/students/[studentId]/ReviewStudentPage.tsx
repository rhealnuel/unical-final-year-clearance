'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { toast } from 'react-toastify'

interface Document {
  _id: string
  requirementId: { _id: string; title: string, acceptedFileType: string }
  fileUrl: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  note?: string
  uploadDate: string
  
  fileSize: string
  reviewDate?: string
  reviewedBy?: string
}

interface StudentInfo {
  _id: string
  name: string
  matricOrStaffId: string
  department: string
  level?: string
}

export default function ReviewStudentPage() {
  const { studentId } = useParams()
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [processingDoc, setProcessingDoc] = useState<string | null>(null)
  const [showRejectModal, setShowRejectModal] = useState<{ show: boolean, docId: string }>({ show: false, docId: '' })
  const [rejectNote, setRejectNote] = useState('')
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null)

  useEffect(() => {
    const fetchDocs = async () => {
      if (!studentId) {
        setInitialLoading(false)
        return
      }

      setInitialLoading(true)

      try {
        const res = await fetch(`/api/review?studentId=${studentId}`)
        
        if (!res.ok) {
          throw new Error('Failed to fetch student documents')
        }

        const data = await res.json()
        
        // Assuming the API returns { student, documents }
        if (data.student) {
          setStudentInfo(data.student)
        }
        
        if (data.documents) {
          setDocuments(data.documents)
        } else if (Array.isArray(data)) {
          // If API returns documents directly
          setDocuments(data)
        }

      } catch (error) {
        console.error('Failed to fetch documents:', error)
        toast.error('Failed to load student documents')
      } finally {
        setInitialLoading(false)
      }
    }

    fetchDocs()
  }, [studentId])

  const updateStatus = async (documentId: string, status: string, note: string = '') => {
    setProcessingDoc(documentId)
    setLoading(true)

    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId, status, note }),
      })

      if (!res.ok) {
        throw new Error('Failed to update document status')
      }

      // Refresh the documents list
      const updatedRes = await fetch(`/api/review?studentId=${studentId}`)
      
      if (updatedRes.ok) {
        const updatedData = await updatedRes.json()
        
        if (updatedData.documents) {
          setDocuments(updatedData.documents)
        } else if (Array.isArray(updatedData)) {
          setDocuments(updatedData)
        }
      }

      toast.success(`Document ${status.toLowerCase()} successfully`)
      setShowRejectModal({ show: false, docId: '' })
      setRejectNote('')

    } catch (error) {
      console.error('Failed to update status:', error)
      toast.error('Failed to update document status')
    } finally {
      setProcessingDoc(null)
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 sm:w-5 sm:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )
      case 'REJECTED':
        return (
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 sm:w-5 sm:h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        )
      case 'PENDING':
        return (
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-100 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 sm:w-5 sm:h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium uppercase tracking-wide"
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
    if (fileType === 'PDF' || fileType === 'pdf') {
      return (
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 sm:w-6 sm:h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
      )
    }
    return (
      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    )
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading student documents...</p>
        </div>
      </div>
    )
  }

  if (!studentId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Invalid Request</h2>
          <p className="text-gray-600">No student ID provided for review.</p>
        </div>
      </div>
    )
  }

  const pendingCount = documents.filter(doc => doc.status === 'PENDING').length
  const approvedCount = documents.filter(doc => doc.status === 'APPROVED').length
  const rejectedCount = documents.filter(doc => doc.status === 'REJECTED').length

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-4 sm:py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center mb-3 sm:mb-4">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Document Review</h1>
          <p className="text-gray-600 text-sm sm:text-lg">Review and approve student clearance documents</p>
        </div>

        {/* Student Info Card */}
        {studentInfo && (
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-4 sm:space-y-0">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto sm:mx-0 flex-shrink-0">
                <span className="text-white font-bold text-lg sm:text-xl">
                  {studentInfo.name.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{studentInfo.name}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-500">Matric/Staff Number</p>
                    <p className="font-semibold text-gray-900 text-sm sm:text-base">{studentInfo.matricOrStaffId}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-500">Department</p>
                    <p className="font-semibold text-gray-900 text-sm sm:text-base">{studentInfo.department}</p>
                  </div>
                  {studentInfo.level && (
                    <div className="sm:col-span-2 lg:col-span-1">
                      <p className="text-xs sm:text-sm text-gray-500">Level</p>
                      <p className="font-semibold text-gray-900 text-sm sm:text-base">{studentInfo.level}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-yellow-600 mb-1">{pendingCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Pending Review</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-green-600 mb-1">{approvedCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Approved</div>
          </div>
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-100 p-4 sm:p-6 text-center">
            <div className="text-xl sm:text-2xl font-bold text-red-600 mb-1">{rejectedCount}</div>
            <div className="text-xs sm:text-sm text-gray-600">Rejected</div>
          </div>
        </div>

        {/* Documents List */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-100">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Student Documents</h2>
            <p className="text-gray-600 text-sm sm:text-base">Review each document and take appropriate action</p>
          </div>
          
          {documents.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <svg className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No Documents Found</h3>
              <p className="text-gray-600 text-sm sm:text-base">This student hasn't uploaded any documents yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {documents.map((doc) => (
                <div key={doc._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors duration-150">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between space-y-4 lg:space-y-0">
                    {/* Left Section */}
                    <div className="flex items-start space-x-3 sm:space-x-4 flex-1">
                      {getFileTypeIcon(doc.requirementId.acceptedFileType)}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 space-y-2 sm:space-y-0">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900 pr-0 sm:pr-4">
                            {doc.requirementId?.title}
                          </h3>
                          <div className="flex items-center space-x-2 sm:space-x-3 self-start sm:self-center">
                            {getStatusIcon(doc.status)}
                            <span className={getStatusBadge(doc.status)}>
                              {doc.status}
                            </span>
                          </div>
                        </div>

                        <div className="mb-3">
                          <div className="text-xs sm:text-sm text-gray-600">
                            <span className="font-medium">File Type:</span> {doc.requirementId.acceptedFileType}
                          </div>
                        </div>

                        {doc.reviewedBy && (
                          <p className="text-xs sm:text-sm text-gray-500 mb-3">
                            Last reviewed by: <span className="font-medium">{doc.reviewedBy}</span>
                          </p>
                        )}

                        {/* Rejection Note */}
                        {doc.note && doc.status === "REJECTED" && (
                          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-start">
                              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                              </svg>
                              <div>
                                <p className="text-xs sm:text-sm font-medium text-red-800">Rejection Reason</p>
                                <p className="text-xs sm:text-sm text-red-700 mt-1">{doc.note}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Section - Actions */}
                    <div className="flex flex-col space-y-3 lg:ml-6 lg:items-end">
                      {/* View File Button */}
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 rounded-lg shadow-sm text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200 w-full lg:w-auto"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View Document
                      </a>

                      {/* Action Buttons */}
                      {doc.status !== "APPROVED" && (
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 w-full lg:w-auto">
                          <button
                            onClick={() => updateStatus(doc._id, 'APPROVED')}
                            disabled={loading || processingDoc === doc._id}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                          >
                            {processingDoc === doc._id && loading ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing...
                              </>
                            ) : (
                              <>
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Approve
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => setShowRejectModal({ show: true, docId: doc._id })}
                            disabled={loading || processingDoc === doc._id}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:from-red-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reject Modal */}
        {showRejectModal.show && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 p-4">
            <div className="relative top-4 sm:top-20 mx-auto p-4 sm:p-5 border w-full max-w-md shadow-lg rounded-xl sm:rounded-2xl bg-white">
              <div className="mt-3">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 text-center mb-4">Reject Document</h3>
                <div className="mt-2 px-0 sm:px-7 py-3">
                  <p className="text-sm text-gray-500 mb-4">
                    Please provide a reason for rejecting this document. This will help the student understand what needs to be corrected.
                  </p>
                  <textarea
                    value={rejectNote}
                    onChange={(e) => setRejectNote(e.target.value)}
                    placeholder="Enter rejection reason..."
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200 resize-none text-sm"
                  />
                </div>
                <div className="flex flex-col sm:flex-row items-center px-0 sm:px-4 py-3 space-y-2 sm:space-y-0 sm:space-x-3">
                  <button
                    onClick={() => {
                      setShowRejectModal({ show: false, docId: '' })
                      setRejectNote('')
                    }}
                    className="w-full sm:flex-1 px-4 py-2 bg-gray-500 text-white text-sm sm:text-base font-medium rounded-lg shadow-sm hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (rejectNote.trim()) {
                        updateStatus(showRejectModal.docId, 'REJECTED', rejectNote.trim())
                      }
                    }}
                    disabled={!rejectNote.trim()}
                    className="w-full sm:flex-1 px-4 py-2 bg-red-600 text-white text-sm sm:text-base font-medium rounded-lg shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    Reject Document
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}