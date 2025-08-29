"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks";
import {
  Home,
  Calendar,
  Car,
  BookOpen,
  MessageSquare,
  Activity,
  DollarSign,
  BarChart2,
  Star,
  User,
  LogOut,
  Menu,
  X,
  Plus,
} from "lucide-react";
import ChatWidget from "@/components/chat/ChatWidget";
import { NotificationBell } from "@/components/notifications/NotificationBell";

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  category?: string;
}

const sidebarItems: SidebarItem[] = [
  { name: 'Overview', href: '/host/dashboard/overview', icon: Home, category: 'Main' },
  { name: 'Calendar', href: '/host/dashboard/calendar', icon: Calendar, category: 'Main' },
  { name: 'Vehicles', href: '/host/dashboard/vehicles', icon: Car, category: 'Management' },
  { name: 'Bookings', href: '/host/dashboard/bookings', icon: BookOpen, category: 'Management' },
  { name: 'Messages', href: '/host/dashboard/messages', icon: MessageSquare, category: 'Management' },
  { name: 'Templates', href: '/host/dashboard/templates', icon: MessageSquare, category: 'Management' },
  { name: 'Telematics', href: '/host/dashboard/telematics', icon: Activity, category: 'Management' },
  { name: 'Earnings', href: '/host/dashboard/earnings', icon: DollarSign, category: 'Insights' },
  { name: 'Performance', href: '/host/dashboard/performance', icon: BarChart2, category: 'Insights' },
  { name: 'Reviews', href: '/host/dashboard/reviews', icon: Star, category: 'Insights' },
  { name: 'Profile', href: '/host/dashboard/profile', icon: User, category: 'Settings' },
]

// Group items by category
const groupedItems = sidebarItems.reduce((acc, item) => {
  const category = item.category || "Other";
  if (!acc[category]) acc[category] = [];
  acc[category].push(item);
  return acc;
}, {} as Record<string, SidebarItem[]>);

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const isActive = (href: string) => {
    if (href === "/host/dashboard/overview") {
      return (
        pathname === "/host/dashboard/overview" ||
        pathname === "/host/dashboard"
      );
    }
    return pathname.startsWith(href);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed top-0 left-0 z-50 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 md:z-auto md:flex md:flex-col
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
              >
                AetherAI
              </Link>
              <NotificationBell receiverId={user?.id} />
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-md hover:bg-gray-100 md:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 overflow-y-auto">
            {Object.entries(groupedItems).map(([category, items]) => (
              <div key={category} className="mb-6">
                <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {category}
                </h3>
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={`
                          flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150
                          ${
                            active
                              ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                              : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                          }
                        `}
                      >
                        <Icon
                          className={`mr-3 h-5 w-5 ${
                            active ? "text-blue-700" : "text-gray-400"
                          }`}
                        />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* User Profile & Logout */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                <User className="h-4 w-4 text-gray-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  Ahmed Syed
                </p>
                <p className="text-xs text-gray-500 truncate">Host</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150"
            >
              <LogOut className="mr-3 h-4 w-4 text-gray-400" />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

interface MobileHeaderProps {
  onMenuClick: () => void;
  title: string;
}

function MobileHeader({ onMenuClick, title }: MobileHeaderProps) {
  const { user } = useAuth();
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-md hover:bg-gray-100"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="ml-3 text-lg font-semibold text-gray-900">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell receiverId={user?.id} />
          <button className="flex items-center px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors duration-150">
            <Plus className="h-4 w-4 mr-1" />
            Add Vehicle
          </button>
        </div>
      </div>
    </header>
  );
}

// Helper function to get page title from pathname
function getPageTitle(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1];

  switch (lastSegment) {
    case 'dashboard':
    case 'overview':
      return 'Overview'
    case 'vehicles':
      return 'Vehiclesss'
    case 'bookings':
      return 'Bookings'
    case 'calendar':
      return 'Calendar'
    case 'messages':
      return 'Messages'
    case 'templates':
      return 'Templates'
    case 'telematics':
      return 'Telematics'
    case 'earnings':
      return 'Earnings'
    case 'performance':
      return 'Performance'
    case 'reviews':
      return 'Reviews'
    case 'profile':
      return 'Profile'
    default:
      return "Overview";
  }
}

export default function HostLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  // Handle chat message sending (optional - will use dummy API if not provided)
  // const handleSendMessage = async (content: string, attachments?: File[]) => {
  //   // This is optional - if not provided, the widget will use the dummy API
  //   // You can integrate with your actual AI API here
  //   console.log('Custom chat handler:', content, attachments)
  // }

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <MobileHeader
          onMenuClick={() => setSidebarOpen(true)}
          title={pageTitle}
        />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4">
            <div className="max-w-7xl mx-auto">{children}</div>
          </div>
        </main>
      </div>

      {/* Chat Widget - using dummy API */}
      <ChatWidget
        initialPosition={{ x: 20, y: 20 }}
        size="md"
        variant="compact"
        // onSendMessage={handleSendMessage} // Comment out to use dummy API
        onPositionChange={(position) => {
          // Optional: Save position to localStorage
          localStorage.setItem("chatPosition", JSON.stringify(position));
        }}
      />
    </div>
  );
}
