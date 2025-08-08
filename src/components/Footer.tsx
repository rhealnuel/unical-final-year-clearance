'use client'

export default function AppFooter() {
  return (
    <footer className="bg-gray-100 border-t border-gray-200 py-4 pt-12">
      <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-600">
        &copy; {new Date().getFullYear()} UNIVERSITY OF CALABAR • All rights reserved.
      </div>
    </footer>
  )
}
