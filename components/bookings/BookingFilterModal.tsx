'use client'

import React from 'react'
import {
  BOOKING_FILTERS_CONFIG,
  DEFAULT_BOOKING_FILTERS,
} from '@/lib/constants'
import { GenericFilterModal } from './GenericFilterModal'

export interface BookingFilters {
  makeAndModel: string
  bookingStatus: string
  documentStatus: string
  tripDateRange: { startDate: string; endDate: string }
  renterNameOrEmail: string
  revenueRange: { min: string; max: string }
  tripDuration: string
  pickupLocation: string
}

interface BookingFilterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters?: BookingFilters
  onApplyFilters?: (filters: BookingFilters) => void
  onResetFilters?: () => void
}

export function BookingFilterModal({
  open,
  onOpenChange,
  filters: initialFilters,
  onApplyFilters,
  onResetFilters,
}: BookingFilterModalProps) {
  // Group filters into rows for better layout
  const filterGroups = [
    ['makeAndModel', 'bookingStatus', 'documentStatus'],
    ['tripDateRange', 'renterNameOrEmail', 'tripDuration'],
    ['revenueRange', 'pickupLocation']
  ]

  const handleApplyFilters = (filters: BookingFilters) => {
    onApplyFilters?.(filters)
  }

  return (
    <GenericFilterModal
      open={open}
      onOpenChange={onOpenChange}
      title="Advanced Filters"
      filtersConfig={BOOKING_FILTERS_CONFIG}
      defaultFilters={DEFAULT_BOOKING_FILTERS}
      filters={initialFilters}
      onApplyFilters={handleApplyFilters}
      onResetFilters={onResetFilters}
      filterGroups={filterGroups}
      columnsPerRow={3}
    />
  )
} 