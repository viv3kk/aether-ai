'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { X, Bell, UserIcon } from "lucide-react"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from '@/components/ui/menubar'
import { useAuth, useUser } from '@/lib/hooks'

const Header: React.FC = () => {
  const [showAnnouncement, setShowAnnouncement] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)   
  const router = useRouter()
  const { isAuthenticated, logout } = useAuth()
  const { profile, isHost } = useUser()

  useEffect(() => {
    // Check if announcement was previously dismissed
    const announcementDismissed = localStorage.getItem('announcementDismissed')
    if (announcementDismissed === 'true') {
      setShowAnnouncement(false)
    }

    // Scroll aware behavior
    let lastScrollY = window.pageYOffset // eslint-disable-line
    let scrollTimeout: NodeJS.Timeout
    
    const handleScroll = () => {
      clearTimeout(scrollTimeout)
      
      scrollTimeout = setTimeout(() => {
        const scrollY = window.pageYOffset
        setIsScrolled(scrollY > 50)
        lastScrollY = scrollY
      }, 100)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const dismissAnnouncement = () => {
    setShowAnnouncement(false)
    localStorage.setItem('announcementDismissed', 'true')
  }

  // Auth status component similar to AuthStatus.tsx
  const renderAuthSection = () => {
    if (!isAuthenticated) {
      return (
        <>
          <Button variant="ghost" className="text-white hover:bg-white/10" asChild>
            <Link href="/login">Log In</Link>
          </Button>
          <Button className="bg-white text-aether-purple hover:bg-white/90 rounded-full px-6">Sign Up</Button>
        </>
      )
    }

    return (
      <>
        <Menubar className="bg-transparent border-none">
          <MenubarMenu>
            <MenubarTrigger className="flex items-center gap-2 px-3 py-2 rounded-md text-white hover:bg-white/10 border-none">
              <UserIcon className="h-4 w-4" />
              <span className="hidden sm:inline-block">{profile?.name || 'User'}</span>
            </MenubarTrigger>
            <MenubarContent>
              {isHost() && (
                <MenubarItem onClick={() => router.push('/host')}>
                  Host Dashboard
                </MenubarItem>
              )}
              <MenubarItem onClick={() => router.push('/profile')}>
                Profile
              </MenubarItem>
              <MenubarItem onClick={() => logout()}>
                Logout
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <Button className="bg-white text-aether-purple hover:bg-white/90 rounded-full px-6" asChild>
          <Link href="/host/dashboard">Dashboard</Link>
        </Button>
      </>
    )
  }

  return (
    <>
      {/* Enhanced Announcement Bar */}
      {showAnnouncement && (
        <div className={`w-full bg-gradient-to-r from-[#F0ECFB] to-[#EBD8FF] text-gray-600 transition-all duration-300 ${isScrolled ? 'opacity-0 -translate-y-full' : 'opacity-100'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
            <div className="flex-1"></div>
            <div className="text-sm font-medium flex items-center">
              <Bell className="mr-2 h-4 w-4" /> New: AI Pricing Engine is now available → 
              <a href="#" className="ml-1 text-aether-purple hover:underline transition-colors">Try it Free</a>
            </div>
            <div className="flex-1 flex justify-end">
              <button 
                onClick={dismissAnnouncement} 
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Dismiss announcement"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
        </div>
      )}
      
      {/* Main Header */}
      <header className={`py-4 px-4 sm:px-6 lg:px-8 absolute top-0 left-0 right-0 z-10 ${showAnnouncement ? 'mt-10' : 'mt-0'} transition-all duration-300`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="text-white font-bold text-xl">AetherAI</Link>
          </div>
          
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/find-cars" className="text-white hover:text-white/80 transition-colors text-sm font-medium">
              Find Cars
            </Link>
            <Button
              variant="ghost"
              className="text-white hover:bg-white/10 text-sm font-medium px-3 py-2"
              onClick={() => router.push('/host/onboarding/user')}
            >
              Become a host
            </Button>
            <a href="#" className="text-white hover:text-white/80 transition-colors text-sm font-medium">Pricing</a>
            
          </nav>
          
          <div className="flex items-center space-x-4">
            {renderAuthSection()}
          </div>
        </div>
      </header>
    </>
  )
}

export default Header 