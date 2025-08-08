'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, usePathname } from 'next/navigation'
import clsx from 'clsx'

interface User {
  _id: string
  name: string
  role: 'STUDENT' | 'SCREENER' | 'ADMIN'
  matricOrStaffId: string
  department?: string
}

interface HeaderProps {
  user: User | null
}

export default function AppHeader({ user }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = "/login"
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const getNavigationLinks = () => {
    if (!user) return []
    if (user.role === 'SCREENER' || user.role === 'ADMIN') {
      return [
        { href: '/staff/dashboard', label: 'Dashboard', icon: 'dashboard' },
        { href: '/staff/requirement', label: 'Requirements', icon: 'requirements' }
      ]
    } else if (user.role === 'STUDENT') {
      return [
        { href: '/student/dashboard', label: 'Dashboard', icon: 'dashboard' },
        { href: '/student/clearance-summary', label: 'Clearance Summary', icon: 'summary' }
      ]
    }
    return []
  }

  const getIcon = (iconType: string) => {
    const baseClass = "w-5 h-5"
    switch (iconType) {
      case 'dashboard':
        return (
          <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v14l-5-3-5 3V5z" />
          </svg>
        )
      case 'requirements':
        return (
          <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )
      case 'summary':
        return (
          <svg className={baseClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        )
      default:
        return null
    }
  }

  const navigationLinks = getNavigationLinks()

  if (!user) return null

  return (
    <header className="bg-white shadow border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-100">
              <Image
                src="/unical-logo.jpeg"
                alt="University Logo"
                width={40}
                height={40}
                className="object-cover"
              />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-gray-800">Student Clearance</h1>
              <p className="text-xs text-gray-500 -mt-1">University of Calabar</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            {navigationLinks.map(link => {
              const isActive = pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={clsx(
                    "flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                  )}
                >
                  {getIcon(link.icon)}
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* User Info + Logout */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-sm">
              <div className="font-semibold text-gray-800">{user.name}</div>
              <div className="text-gray-500 text-xs">
                {user.matricOrStaffId} • {user.role}
                {user.department && ` • ${user.department}`}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium transition"
            >
              Logout
            </button>
          </div>

          {/* Mobile menu toggle */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md focus:outline-none hover:bg-gray-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={isMobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white px-4 py-3 border-t space-y-2">
          {navigationLinks.map(link => {
            const isActive = pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition",
                  isActive
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {getIcon(link.icon)}
                <span>{link.label}</span>
              </Link>
            )
          })}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-100 rounded-md text-sm font-medium transition"
          >
            Logout
          </button>
        </div>
      )}
    </header>
  )
}
