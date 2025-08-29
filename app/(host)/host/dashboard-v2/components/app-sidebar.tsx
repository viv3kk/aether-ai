'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Home, Calendar, Car, BookOpen, MessageSquare, Activity,
  DollarSign, BarChart2, Star, User, LogOut,
  ChevronRight
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

interface SidebarItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface SidebarGroup {
  title: string
  items: SidebarItem[]
}

const sidebarGroups: SidebarGroup[] = [
  {
    title: "Main",
    items: [
      { name: 'Overview', href: '/host/dashboard-v2/overview', icon: Home },
      { name: 'Calendar', href: '/host/dashboard-v2/calendar', icon: Calendar },
    ]
  },
  {
    title: "Management", 
    items: [
      { name: 'Vehicles', href: '/host/dashboard-v2/vehicles', icon: Car },
      { name: 'Bookings', href: '/host/dashboard-v2/bookings', icon: BookOpen },
      { name: 'Messages', href: '/host/dashboard-v2/messages', icon: MessageSquare },
      { name: 'Telematics', href: '/host/dashboard-v2/telematics', icon: Activity },
    ]
  },
  {
    title: "Insights",
    items: [
      { name: 'Earnings', href: '/host/dashboard-v2/earnings', icon: DollarSign },
      { name: 'Performance', href: '/host/dashboard-v2/performance', icon: BarChart2 },
      { name: 'Reviews', href: '/host/dashboard-v2/reviews', icon: Star },
    ]
  },
  {
    title: "Settings",
    items: [
      { name: 'Profile', href: '/host/dashboard-v2/profile', icon: User },
    ]
  }
]

export function AppSidebar() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/host/dashboard-v2/overview') {
      return pathname === '/host/dashboard-v2/overview' || pathname === '/host/dashboard-v2'
    }
    return pathname.startsWith(href)
  }

  const hasActiveItem = (items: SidebarItem[]) => {
    return items.some(item => isActive(item.href))
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex items-center px-4 py-2">
          <h1 className="text-xl font-bold text-blue-600">AetherAI</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {sidebarGroups.map((group) => (
          <Collapsible key={group.title} defaultOpen={hasActiveItem(group.items)} className="group/collapsible">
            <SidebarGroup>
              <SidebarGroupLabel asChild>
                <CollapsibleTrigger className="flex w-full items-center justify-between hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                  {group.title}
                  <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </CollapsibleTrigger>
              </SidebarGroupLabel>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => {
                      const Icon = item.icon
                      const active = isActive(item.href)
                      
                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton asChild isActive={active}>
                            <Link href={item.href}>
                              <Icon />
                              <span>{item.name}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center p-2 rounded-md">
              <div className="w-8 h-8 bg-sidebar-accent rounded-full flex items-center justify-center mr-3">
                <User className="h-4 w-4 text-sidebar-accent-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">Ahmed Syed</p>
                <p className="text-xs text-sidebar-foreground/70 truncate">Host</p>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
} 