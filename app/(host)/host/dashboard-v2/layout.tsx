'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { 
  Breadcrumb,
  BreadcrumbItem, 
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { AppSidebar } from './components/app-sidebar'

// Helper function to get page title from pathname
function getPageTitle(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean)
  const lastSegment = segments[segments.length - 1]
  
  switch (lastSegment) {
    case 'dashboard-v2':
    case 'overview':
      return 'Overview'
    case 'vehicles':
      return 'Vehicles'
    case 'bookings':
      return 'Bookings'
    case 'calendar':
      return 'Calendar'
    case 'messages':
      return 'Messages'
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
      return 'Overview'
  }
}

// Helper function to generate breadcrumbs
function getBreadcrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)
  const breadcrumbs = [{ title: 'Dashboard', href: '/host/dashboard-v2' }]
  
  if (segments.length > 2) {
    const pageSegment = segments[segments.length - 1]
    if (pageSegment !== 'dashboard-v2') {
      const pageTitle = getPageTitle(pathname)
      breadcrumbs.push({ 
        title: pageTitle, 
        href: pathname 
      })
    }
  }
  
  return breadcrumbs
}

export default function DashboardV2Layout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const pageTitle = getPageTitle(pathname)
  const breadcrumbs = getBreadcrumbs(pathname)

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Header */}
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center justify-between w-full px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-1" />
              <Breadcrumb>
                <BreadcrumbList>
                  {breadcrumbs.map((breadcrumb, index) => (
                    <React.Fragment key={breadcrumb.href}>
                      <BreadcrumbItem className="hidden md:block">
                        {index === breadcrumbs.length - 1 ? (
                          <BreadcrumbPage>{breadcrumb.title}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink href={breadcrumb.href}>
                            {breadcrumb.title}
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                      {index < breadcrumbs.length - 1 && <BreadcrumbSeparator className="hidden md:block" />}
                    </React.Fragment>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
              <h1 className="text-lg font-semibold text-gray-900 md:hidden">{pageTitle}</h1>
            </div>
            {/* <button className="flex items-center px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors duration-150">
              <Plus className="h-4 w-4 mr-1" />
              Add Vehicle
            </button> */}
          </div>
        </header>
        
        {/* Main content */}
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
} 