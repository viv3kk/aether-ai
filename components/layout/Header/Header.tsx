'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Menu } from 'lucide-react'
import { AuthStatus } from '@/components/auth'
import { useUser } from '@/lib/hooks/use-user'

const navigation = [
  { name: 'Find a Car', href: '/find-cars' },
  { name: 'Invest', href: '/investors' },
  { name: 'Partners', href: '/partners' }
]

export function Header() {
  const router = useRouter()
  const { isAuthenticated, isHost } = useUser()

  const handleBecomeHostClick = () => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    if (isHost()) {
      router.push('/host')
    } else {
      router.push('/host/get-started')
    }
  }

  // Filter out "Become a Host" if the user is already a host
  const filteredNavigation = isHost() 
    ? navigation 
    : [...navigation, { name: 'Become a Host', href: '/host/get-started' }]

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm py-4">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-bold text-gray-900">
              AetherAI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {filteredNavigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                onClick={(e) => {
                  if (item.name === 'Become a Host') {
                    e.preventDefault()
                    handleBecomeHostClick()
                  }
                }}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <AuthStatus />
          </div>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden"
              >
                <Menu className="text-gray-900" />
              </Button>
            </SheetTrigger>
            <SheetContent title="Navigation Menu">
              <nav className="flex flex-col gap-4 mt-8">
                {filteredNavigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="text-lg font-medium text-gray-900 hover:text-teal-600"
                    onClick={(e) => {
                      if (item.name === 'Become a Host') {
                        e.preventDefault()
                        handleBecomeHostClick()
                      }
                    }}
                  >
                    {item.name}
                  </Link>
                ))}
                <hr className="my-4" />
                <div className="px-2">
                  <AuthStatus />
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
} 