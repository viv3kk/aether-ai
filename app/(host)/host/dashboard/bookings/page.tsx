'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { 
  TrendingUp, Calendar, FileText, DollarSign, 
   MoreHorizontal, User, 
  ChevronDown, X, MessageCircle, 
  Edit3, Trash2, Circle, 
  AlertCircle, Car, RefreshCw
} from 'lucide-react'
import { useBooking } from '@/lib/hooks/use-booking'
import type { BookingListingDTO } from '@/lib/services/api/models/booking.models'
import type { VehilceListDTO } from '@/lib/services/api/models/booking.models'
import { calculateDurationDays, formatBookingDateRange } from '@/lib/utils/time'
import { getFirstImageUrl, isValidImageUrl } from '@/lib/utils'
import { 
  DOCUMENT_STATUS, 
  DOCUMENT_STATUS_LABELS, 
  DOCUMENT_STATUS_COLORS,
  ACTION_BUTTON_LABELS,
  ACTION_BUTTON_STYLES,
  type DocumentStatus,
  DEFAULT_BOOKING_FILTERS,
  transformFiltersToQueryParams
} from '@/lib/constants'
import { BookingFilterModal } from '@/components/bookings/BookingFilterModal'
import { BlockDatesModal } from '@/components/bookings/BlockDatesModal'
import type { BookingFilters } from '@/components/bookings/BookingFilterModal'
import { Button } from '@/components/ui/button'

// Summary Card Component
function SummaryCard({ title, value, icon: Icon, bgColor, iconColor }: {
  title: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  bgColor: string
  iconColor: string
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center`}>
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
      </div>
    </div>
  )
}

// Status Badge Component
function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusStyles(status)}`}>
      {status}
    </span>
  )
}

function LoadingSkeleton() {
  return (
    <div className="px-6 py-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="h-8 bg-gray-200 rounded w-64 mb-2 animate-pulse"></div>
        <div className="h-4 bg-gray-200 rounded w-96 animate-pulse"></div>
      </div>

      {/* Loading Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="animate-pulse">
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Loading Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="animate-pulse p-6 space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ErrorState({ error, onRetry }: { error: Error | null, onRetry: () => void }) {
  return (
    <div className="px-6 py-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Host Dashboard</h1>
        <p className="text-gray-600">Manage your bookings and approve renter documents</p>
      </div>

      {/* Error Message */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-red-800">Error loading bookings</h3>
            <p className="mt-1 text-sm text-red-700">
              {error?.message || 'Failed to load booking data. Please try again.'}
            </p>
          </div>
          <Button
            onClick={onRetry}
            variant="outline"
            size="sm"
            className="ml-3 flex items-center space-x-2"
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Retry
          </Button>
        </div>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="text-center py-12">
        <Calendar className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings</h3>
        <p className="mt-1 text-sm text-gray-500">
          You don't have any bookings yet. When customers book your vehicles, they'll appear here.
        </p>
      </div>
    </div>
  )
}

export default function BookingsPage() {
  const [filters, setFilters] = useState<BookingFilters>(DEFAULT_BOOKING_FILTERS)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const { useBookingListRaw, createPageable } = useBooking()
  const pageable = createPageable(0, 20, ['createdAt,desc'])
  const queryParams = transformFiltersToQueryParams(filters as unknown as Record<string, unknown>) as Record<string, string>
  const { data: bookingData, isLoading, error, refetch } = useBookingListRaw(queryParams, pageable)
  const allBookings = bookingData?.content || []
  const totalElements = bookingData?.totalElements || 0

  // State for UI controls
  const [sortBy, setSortBy] = useState('Sort by Date')
  const [showDropdownId, setShowDropdownId] = useState<string | null>(null)
  const [showBlockDatesModal, setShowBlockDatesModal] = useState(false)
  const [blockDatesVehicle, setBlockDatesVehicle] = useState<VehilceListDTO | null>(null)

  // TODO: Replace with backend sorting logic
  const sortedBookings = allBookings.sort((a, b) => {
    switch (sortBy) {
      case 'Newest First':
        return new Date(b.durationInfo?.startDate || 0).getTime() - new Date(a.durationInfo?.startDate || 0).getTime()
      case 'Oldest First':
        return new Date(a.durationInfo?.startDate || 0).getTime() - new Date(b.durationInfo?.startDate || 0).getTime()
      case 'Sort by Amount':
        return (b.priceBreakup?.totalPriceInCents || 0) - (a.priceBreakup?.totalPriceInCents || 0)
      case 'Sort by Status':
        return (a.status || '').localeCompare(b.status || '')
      default: // 'Sort by Date'
        return new Date(b.durationInfo?.startDate || 0).getTime() - new Date(a.durationInfo?.startDate || 0).getTime()
    }
  })

  const bookings = sortedBookings

  // Calculate summary statistics with null checks
  const activeTrips = bookings.filter(b => b.status?.toLowerCase() === 'confirmed').length
  const upcomingTrips = bookings.filter(b => b.status?.toLowerCase() === 'pending').length
  const pendingReviews = 0 // Would need additional data for document status
  const thisMonthEarnings = bookings.reduce((total, booking) => {
    const duration = booking.durationInfo?.days || 0
    const perDayRange = booking.perDayRange || 0
    return total + (perDayRange * duration)
  }, 0)

  // Helper functions
  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return <Circle className="h-3 w-3 text-green-500 fill-current" />
      case 'pending':
        return <Circle className="h-3 w-3 text-blue-500 fill-current" />
      case 'completed':
        return <Circle className="h-3 w-3 text-gray-500 fill-current" />
      case 'cancelled':
        return <Circle className="h-3 w-3 text-red-500 fill-current" />
      default:
        return <Circle className="h-3 w-3 text-gray-400 fill-current" />
    }
  }

  const getDocumentStatusBadge = (documentStatus: DocumentStatus) => {
    const statusKey = documentStatus.toUpperCase() as keyof typeof DOCUMENT_STATUS
    const colors = DOCUMENT_STATUS_COLORS[DOCUMENT_STATUS[statusKey]] || DOCUMENT_STATUS_COLORS[DOCUMENT_STATUS.NOT_UPLOADED]
    const label = DOCUMENT_STATUS_LABELS[DOCUMENT_STATUS[statusKey]] || 'Unknown'

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text} ${colors.border}`}>
        <Circle className="h-3 w-3 mr-1 fill-current" />
        {label}
      </span>
    )
  }

  const handleDropdownAction = (bookingId: string, action: string) => {
    if (action === 'block') {
      const booking = allBookings.find(b => b.id === bookingId)
      setBlockDatesVehicle(booking?.vehicle || null)
      setShowBlockDatesModal(true)
      setShowDropdownId(null)
      return
    }
    console.log(`Action: ${action} on booking: ${bookingId}`)
    setShowDropdownId(null)
  }

  const getActionButtonText = (booking: BookingListingDTO) => {
    return booking.actionButtonStatus ? ACTION_BUTTON_LABELS[booking.actionButtonStatus] || 'View Trip' : 'View Trip'
  }

  const getActionButtonStyle = (booking: BookingListingDTO) => {
    return booking.actionButtonStatus ? ACTION_BUTTON_STYLES[booking.actionButtonStatus] || 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-600 text-white hover:bg-blue-700'
  }

  if (isLoading) {
    return <LoadingSkeleton />
  }

  if (error) {
    return <ErrorState error={error} onRetry={() => refetch()} />
  }

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Host Dashboard</h1>
        <p className="text-gray-600">Manage your bookings and approve renter documents</p>
        </div>

      <BookingFilterModal
        open={showFilterModal}
        onOpenChange={setShowFilterModal}
        filters={filters}
        onApplyFilters={appliedFilters => {
          console.log('Applying new filters:', appliedFilters)
          setFilters(appliedFilters)
          setShowFilterModal(false)
        }}
        onResetFilters={() => {
          console.log('Resetting filters to defaults')
          setFilters(DEFAULT_BOOKING_FILTERS)
        }}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <SummaryCard
          title="Active Trips"
          value={activeTrips.toString()}
          icon={TrendingUp}
          bgColor="bg-green-50"
          iconColor="text-green-600"
        />
        <SummaryCard
          title="Upcoming"
          value={upcomingTrips.toString()}
          icon={Calendar}
          bgColor="bg-blue-50"
          iconColor="text-blue-600"
        />
        <SummaryCard
          title="Pending Reviews"
          value={pendingReviews.toString()}
          icon={FileText}
          bgColor="bg-orange-50"
          iconColor="text-orange-600"
        />
        <SummaryCard
          title="This Month"
          value={`$${thisMonthEarnings.toLocaleString()}`}
          icon={DollarSign}
          bgColor="bg-green-50"
          iconColor="text-green-600"
        />
      </div>



      {/* Booking Details Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <h2 className="text-xl font-semibold text-gray-900">Booking Details</h2>
            
            {/* Filters and Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              
              <Button
                onClick={() => refetch()}
                disabled={isLoading}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </Button>
              
              <Button
                onClick={() => setShowFilterModal(true)}
                variant="outline"
                size="sm"
              >
                <span>Filters</span>
              </Button>

              {/* TODO: Replace with backend sorting - currently client-side sorting */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-white px-4 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium text-gray-700"
                  aria-label="Sort bookings"
                >
                  <option>Sort by Date</option>
                  <option>Newest First</option>
                  <option>Oldest First</option>
                  <option>Sort by Amount</option>
                  <option>Sort by Status</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Table Content */}
        {bookings.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Table Header - Desktop Only */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-3 bg-gray-50 text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-200">
              
              <div className="col-span-2">Renter</div>
              <div className="col-span-2">Vehicle</div>
              <div className="col-span-3">Trip Info</div>
              <div className="col-span-2">Location</div>
              <div className="col-span-1 text-right pr-4">Price</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            {/* Booking Rows */}
            <div className="divide-y divide-gray-100">
              {bookings.map((booking) => {
                // Add null checks for all optional properties
                if (!booking.id || !booking.durationInfo?.startDate || !booking.durationInfo?.endDate) {
                  return null
                }

                const duration = calculateDurationDays(booking.durationInfo.startDate, booking.durationInfo.endDate)
                const totalAmount = booking.priceBreakup?.totalPriceInCents || 0

                return (
                  <div key={booking.id} className="px-6 py-3 hover:bg-gray-50 transition-colors min-h-[64px] flex items-center">
                    {/* Desktop Layout */}
                    <div className="hidden lg:grid lg:grid-cols-12 gap-4 items-center w-full">
                      
                      {/* Renter */}
                      <div className="col-span-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-gray-900 truncate">{booking.renter?.name || 'Unknown Renter'}</div>
                            <div className="text-xs text-gray-500 truncate">{booking.id}</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Vehicle */}
                      <div className="col-span-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {(() => {
                              const imageUrl = getFirstImageUrl(booking.vehicle?.images)
                              return isValidImageUrl(imageUrl) ? (
                                <img 
                                  src={imageUrl} 
                                  alt={`${booking.vehicle?.make || ''} ${booking.vehicle?.model || ''}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Car className="h-4 w-4 text-gray-500" />
                              )
                            })()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-gray-900 whitespace-nowrap truncate max-w-[180px]">
                              {booking.vehicle?.modelYear || ''} {booking.vehicle?.make || ''} {booking.vehicle?.model || 'Unknown Vehicle'}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Trip Info + Status */}
                      <div className="col-span-3">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">
                            {formatBookingDateRange(booking.durationInfo.startDate, booking.durationInfo.endDate)}
                          </div>
                          <div className="text-xs text-gray-500">({duration}d)</div>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(booking.status || '')}
                              <StatusBadge status={booking.status || 'unknown'} />
                            </div>
                            {booking.documentStatus && getDocumentStatusBadge(booking.documentStatus)}
                          </div>
                        </div>
                      </div>

                      {/* Location */}
                      <div className="col-span-2">
                        <div className="text-sm text-gray-900">
                          {booking.pickupLocation?.address || booking.pickupLocation?.city || 'Location not specified'}
                        </div>
                      </div>
                      
                      {/* Price */}
                      <div className="col-span-1 text-right pr-4">
                        <div className="font-bold text-gray-900 whitespace-nowrap">
                          ${totalAmount}
                        </div>
                      </div>
                      
                      {/* Action */}
                      <div className="col-span-2">
                        <div className="flex items-center justify-end space-x-3">
                          <Link
                            href={`/host/dashboard/bookings/${booking.id}`}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors min-w-[120px] text-center ${getActionButtonStyle(booking)}`}
                          >
                            {getActionButtonText(booking)}
                          </Link>
                          <div className="relative">
                            <Button 
                              onClick={() => setShowDropdownId(showDropdownId === booking.id ? null : booking.id!)}
                              variant="ghost"
                              size="sm"
                              className="p-1.5"
                              aria-label="More actions"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            
                            {/* Dropdown Menu */}
                            {showDropdownId === booking.id && (
                              <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                                <Button 
                                  onClick={() => handleDropdownAction(booking.id!, 'edit')}
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start"
                                >
                                  <Edit3 className="h-4 w-4 mr-2" />
                                  <span>Edit Trip Dates</span>
                                </Button>
                                <Button 
                                  onClick={() => handleDropdownAction(booking.id!, 'message')}
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start"
                                >
                                  <MessageCircle className="h-4 w-4 mr-2" />
                                  <span>Send Message</span>
                                </Button>
                                <Button 
                                  onClick={() => handleDropdownAction(booking.id!, 'block')}
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start"
                                >
                                  <Calendar className="h-4 w-4 mr-2" />
                                  <span>Block Dates</span>
                                </Button>
                                <Button 
                                  onClick={() => handleDropdownAction(booking.id!, 'cancel')}
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start"
                                >
                                  <X className="h-4 w-4 mr-2" />
                                  <span>Cancel Booking</span>
                                </Button>
                                <div className="border-t border-gray-100 my-1"></div>
                                <Button 
                                  onClick={() => handleDropdownAction(booking.id!, 'delete')}
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  <span>Delete Booking</span>
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mobile Layout */}
                    <div className="lg:hidden w-full min-h-[64px] flex flex-col justify-center">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-3">
                          
                          <div>
                            <div className="flex items-center space-x-2 mt-1">
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(booking.status || '')}
                                <StatusBadge status={booking.status || 'unknown'} />
                              </div>
                              {booking.documentStatus && getDocumentStatusBadge(booking.documentStatus)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-gray-900">${totalAmount}</div>
                        </div>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-900">{booking.renter?.name || 'Unknown Renter'}</span>
                            <div className="text-xs text-gray-500">Booking ID: {booking.id!.slice(-6)}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                            {(() => {
                              const imageUrl = getFirstImageUrl(booking.vehicle?.images)
                              return isValidImageUrl(imageUrl) ? (
                                <img 
                                  src={imageUrl} 
                                  alt={`${booking.vehicle?.make || ''} ${booking.vehicle?.model || ''}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Car className="h-4 w-4 text-gray-500" />
                              )
                            })()}
                          </div>
                          <div className="text-sm text-gray-900 font-medium">
                            {booking.vehicle?.modelYear || ''} {booking.vehicle?.make || ''} {booking.vehicle?.model || 'Unknown Vehicle'}
                          </div>
                        </div>
                        <div className="text-sm text-gray-900">
                          {formatBookingDateRange(booking.durationInfo.startDate, booking.durationInfo.endDate)}
                          <span className="text-xs text-gray-500 ml-2">({duration}d)</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-end">
                        <Link
                          href={`/host/dashboard/bookings/${booking.id}`}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors min-w-[120px] text-center ${getActionButtonStyle(booking)}`}
                        >
                          {getActionButtonText(booking)}
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* Table Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-sm text-gray-500">
            Showing {bookings.length} of {totalElements} bookings
          </div>

        </div>
      </div>

      {/* Block Dates Modal */}
      {blockDatesVehicle && (
        <BlockDatesModal
          open={showBlockDatesModal}
          onOpenChange={open => {
            setShowBlockDatesModal(open)
            if (!open) setBlockDatesVehicle(null)
          }}
          vehicle={{
            id: blockDatesVehicle.id!,
            make: blockDatesVehicle.make,
            model: blockDatesVehicle.model,
            modelYear: blockDatesVehicle.modelYear
          }}
        />
      )}
    </div>
  )
} 