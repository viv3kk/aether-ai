'use client'

import React from 'react'
import Link from 'next/link'
import { 
  Home, Car, Calendar, MessageSquare, BarChart2, 
  DollarSign, User, Settings, LogOut, Activity, BookOpen
} from 'lucide-react'

export default function HostSidebar() {
  // Define menu categories and items
  const menuItems = [
    {
      category: 'Menu',
      items: [
        { name: 'Dashboard', icon: <Home className="h-5 w-5 mr-3" />, href: '/host/dashboard', active: true },
        { name: 'Calendar', icon: <Calendar className="h-5 w-5 mr-3" />, href: '/host/calendar' },
      ]
    },
    {
      category: 'Management',
      items: [
        { name: 'Vehicles', icon: <Car className="h-5 w-5 mr-3" />, href: '/host/vehicles' },
        { name: 'Bookings', icon: <BookOpen className="h-5 w-5 mr-3" />, href: '/host/bookings' },
        { name: 'Messages', icon: <MessageSquare className="h-5 w-5 mr-3" />, href: '/host/messages' },
        { name: 'Telematics', icon: <Activity className="h-5 w-5 mr-3" />, href: '/host/telematics' },
      ]
    },
    {
      category: 'Insights',
      items: [
        { name: 'Earnings', icon: <DollarSign className="h-5 w-5 mr-3" />, href: '/host/earnings' },
        { name: 'Performance', icon: <BarChart2 className="h-5 w-5 mr-3" />, href: '/host/performance' },
        { name: 'Reviews', icon: <MessageSquare className="h-5 w-5 mr-3" />, href: '/host/reviews' },
      ]
    },
    {
      category: 'Settings',
      items: [
        { name: 'Profile', icon: <User className="h-5 w-5 mr-3" />, href: '/host/profile' },
        { name: 'Settings', icon: <Settings className="h-5 w-5 mr-3" />, href: '/host/settings' },
      ]
    }
  ]

  return (
    <aside className="w-64 bg-white shadow-md flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-aether-blue">AetherAI</h1>
      </div>

      <nav className="flex-grow px-4 space-y-1 overflow-y-auto">
        {menuItems.map((category, index) => (
          <div key={index}>
            <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">{category.category}</p>
            {category.items.map((item, itemIndex) => (
              <Link 
                key={itemIndex}
                href={item.href}
                className={`flex items-center px-3 py-2 rounded-md mb-1 ${
                  item.active 
                    ? 'text-aether-blue bg-blue-50 font-medium' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
            {/* Fallback avatar icon instead of image */}
            <User className="h-5 w-5 text-gray-500" />
          </div>
          <div>
            <p className="font-semibold text-gray-800">Ahmed Syed</p>
            <p className="text-sm text-gray-500">Host</p>
          </div>
        </div>
        
        <Link href="/auth/logout" className="flex items-center mt-4 text-gray-700 hover:text-aether-blue">
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </Link>
      </div>
    </aside>
  )
} 