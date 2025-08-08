'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify';

interface User {
  _id: string;
  name: string;
  role: 'STUDENT' | 'SCREENER' | 'ADMIN';
  matricOrStaffId: string;
  department?: string;
}

interface Requirement {
  _id: string;
  title: string;
  department: string;
  acceptedFileType: 'PDF' | 'IMAGE';
  createdBy: string;
  createdAt: string;
}

interface Props {
  user: User | null;
}

export default function CreateRequirementPage({ user }: Props) {
  const [form, setForm] = useState({
    title: '',
    acceptedFileType: ''
  })
  const [loading, setLoading] = useState(false)
  const [requirements, setRequirements] = useState<Requirement[]>([])
  const [fetchingRequirements, setFetchingRequirements] = useState(false)
  const router = useRouter()

  const fileTypes = [
    { value: 'PDF', label: 'PDF Documents', icon: 'pdf' },
    { value: 'IMAGE', label: 'Image Files', icon: 'image' }
  ]

  // Fetch existing requirements
  const fetchRequirements = async () => {
    if (!user?.department) return

    setFetchingRequirements(true)
    
    try {
      const res = await fetch(`/api/requirements?department=${user.department}`)
      const data = await res.json()
      if (res.ok) {
        setRequirements(data)
      }
    } catch (error) {
      console.error('Failed to fetch requirements:', error)
    } finally {
      setFetchingRequirements(false)
    }
  }

  useEffect(() => {
    fetchRequirements()
  }, [user?.department])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const requirementData = {
        title: form.title,
        department: user?.department,
        acceptedFileType: form.acceptedFileType
      }

      const res = await fetch('/api/requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requirementData),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success('Requirement created successfully!')
        setForm({ title: '', acceptedFileType: '' }) // Reset form
        fetchRequirements() // Refetch requirements
        // router.push('/staff/requirements')
      } else {
        toast.error(data.error || 'Failed to create requirement')
      }
    } catch (error) {
      toast.error('An error occurred while creating the requirement')
    } finally {
      setLoading(false)
    }
  }

  const getFileTypeIcon = (iconType: string) => {
    if (iconType === 'pdf') {
      return (
        <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
      )
    }
    return (
      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    )
  }

  if (!user?.department) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You need to be assigned to a department to create requirements.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Create New Requirement</h1>
          <p className="text-gray-600 text-lg">Add a new document requirement for {user?.department}</p>
          
          {/* User Info Badge */}
          <div className="mt-4 inline-flex items-center px-4 py-2 bg-purple-100 rounded-full">
            <svg className="w-4 h-4 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="text-sm font-medium text-purple-800">
              Creating for: {user?.department}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="space-y-6">
              {/* Requirement Title Field */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Requirement Title
                </label>
                <div className="relative">
                  <input
                    id="title"
                    name="title"
                    type="text"
                    placeholder="e.g., Library Clearance Certificate"
                    required
                    value={form.title}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Enter a clear, descriptive title for the requirement
                </p>
              </div>

              {/* Department Info Display */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 border border-purple-200">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Department Assignment</h3>
                    <p className="text-sm text-gray-600">
                      This requirement will be assigned to: <span className="font-medium text-purple-600">{user?.department}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Based on your account: {user?.name} ({user?.matricOrStaffId})
                    </p>
                  </div>
                </div>
              </div>

              {/* Accepted File Type Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Accepted File Type
                </label>
                <div className="space-y-3">
                  {fileTypes.map((fileType) => (
                    <div key={fileType.value} className="relative">
                      <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors duration-200">
                        <input
                          type="radio"
                          name="acceptedFileType"
                          value={fileType.value}
                          checked={form.acceptedFileType === fileType.value}
                          onChange={handleChange}
                          className="sr-only"
                        />
                        <div className={`flex items-center w-full ${
                          form.acceptedFileType === fileType.value
                            ? 'text-purple-700 bg-purple-50 border-purple-500 ring-2 ring-purple-500'
                            : 'text-gray-700'
                        } rounded-lg p-2 -m-2`}>
                          {getFileTypeIcon(fileType.icon)}
                          <div className="flex-1">
                            <div className="font-medium">{fileType.label}</div>
                            <div className="text-sm text-gray-500">
                              {fileType.value === 'PDF' 
                                ? 'Accept PDF documents only (certificates, forms, letters)'
                                : 'Accept image files (JPG, PNG, GIF) for photos and scanned documents'
                              }
                            </div>
                          </div>
                          {form.acceptedFileType === fileType.value && (
                            <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center ml-3">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Select the type of file students should upload for this requirement
                </p>
              </div>

              {/* Preview Section */}
              {(form.title || form.acceptedFileType) && (
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Preview</h4>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start space-x-3">
                      {form.acceptedFileType && getFileTypeIcon(form.acceptedFileType.toLowerCase())}
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900">
                          {form.title || 'Requirement Title'}
                        </h5>
                        <p className="text-sm text-gray-600 mt-1">
                          Department: {user?.department}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Accepts: {form.acceptedFileType ? 
                            (form.acceptedFileType === 'PDF' ? 'PDF Documents' : 'Image Files') : 
                            'File type not selected'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={loading || !form.title || !form.acceptedFileType}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Requirement...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Create Requirement
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Existing Requirements Section */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Existing Requirements</h2>
                  <p className="text-gray-600">Current requirements for {user?.department}</p>
                </div>
                <button
                  onClick={fetchRequirements}
                  disabled={fetchingRequirements}
                  className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
                >
                  <svg className={`w-5 h-5 text-gray-600 ${fetchingRequirements ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {fetchingRequirements ? (
                <div className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
                  <p className="text-gray-600 text-sm">Loading requirements...</p>
                </div>
              ) : requirements.length === 0 ? (
                <div className="p-6 text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-gray-600 text-sm">No requirements created yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {requirements.map((requirement) => (
                    <div key={requirement._id} className="p-4 hover:bg-gray-50 transition-colors duration-150">
                      <div className="flex items-start space-x-3">
                        {getFileTypeIcon(requirement.acceptedFileType.toLowerCase())}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate">
                            {requirement.title}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            Type: {requirement.acceptedFileType}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Created: {requirement.createdAt}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-blue-900 mb-1">Tips for Creating Requirements</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Use clear, descriptive titles that students can easily understand</li>
                <li>• Choose the appropriate file type based on the document nature</li>
                <li>• Select PDF for official documents and IMAGE for photos or scanned items</li>
                <li>• Requirements are automatically assigned to your department</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}