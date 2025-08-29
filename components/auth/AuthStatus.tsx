'use client'

import { useAuth, useUser } from '@/lib/hooks'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { UserIcon } from 'lucide-react'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from '@/components/ui/menubar'

/**
 * AuthStatus component for the header
 * Shows login button for unauthenticated users
 * Shows user info and menu for authenticated users
 */
export function AuthStatus() {
  const router = useRouter()
  const { isAuthenticated, logout } = useAuth()
  const { profile, isHost } = useUser()

  // If not authenticated, show login button
  if (!isAuthenticated) {
    return (
      <Link 
        href="/login" 
        className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white"
      >
        Login
      </Link>
    )
  }

  // If authenticated, show user menu
  return (
    <Menubar className="hover:bg-gray-100">
      <MenubarMenu>
        <MenubarTrigger className="flex items-center gap-2 px-3 py-2 rounded-md">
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
  )
} 