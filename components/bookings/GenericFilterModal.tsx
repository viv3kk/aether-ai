
'use client'

import React, { useState } from 'react'
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalClose,
} from '@/components/ui/responsive-modal'
import { Button } from '@/components/ui/button'
import { FilterFieldRenderer } from './FilterFieldRenderer'
import { type FilterConfig } from '@/lib/constants'
import { DateRange } from 'react-day-picker'

type FilterValue = string | { min: string; max: string } | DateRange | undefined

interface GenericFilterModalProps<T = Record<string, FilterValue>> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  filtersConfig: Record<string, FilterConfig>
  defaultFilters: T
  filters?: T
  onApplyFilters?: (filters: T) => void
  onResetFilters?: () => void
  filterGroups?: string[][]
  columnsPerRow?: number
}

export function GenericFilterModal<T = Record<string, FilterValue>>({
  open,
  onOpenChange,
  title = 'Advanced Filters',
  filtersConfig,
  defaultFilters,
  filters: initialFilters,
  onApplyFilters,
  onResetFilters,
  filterGroups,
  columnsPerRow = 3,
}: GenericFilterModalProps<T>) {
  const [filters, setFilters] = useState<T>({
    ...defaultFilters,
    ...initialFilters
  })

  const updateFilter = (key: string, value: FilterValue) => {
    const newFilters = { ...filters, [key]: value } as T
    setFilters(newFilters)
    // Remove onFiltersChange call - filters should only be applied on Apply Filters click
  }

  const handleApplyFilters = () => {
    onApplyFilters?.(filters)
    onOpenChange(false)
  }

  const handleResetFilters = () => {
    setFilters(defaultFilters)
    onResetFilters?.()
  }

  // If no filter groups provided, create default groups
  const groups = filterGroups || Object.keys(filtersConfig).reduce((acc, key, index) => {
    const groupIndex = Math.floor(index / columnsPerRow)
    if (!acc[groupIndex]) acc[groupIndex] = []
    acc[groupIndex].push(key)
    return acc
  }, [] as string[][])

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange}>
      <ResponsiveModalContent className="!w-[70vw] !max-w-[70vw] max-h-[90vh] overflow-y-auto">
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>{title}</ResponsiveModalTitle>
          <ResponsiveModalClose />
        </ResponsiveModalHeader>
        
        <div className="p-6 space-y-6">
          {groups.map((group, groupIndex) => (
            <div key={groupIndex} className={`grid grid-cols-1 md:grid-cols-${columnsPerRow} gap-6`}>
              {group.map((filterKey) => {
                const config = filtersConfig[filterKey]
                if (!config) return null

                return (
                  <FilterFieldRenderer
                    key={filterKey}
                    config={config}
                    value={(filters as Record<string, FilterValue>)[filterKey]}
                    onChange={(value) => updateFilter(filterKey, value)}
                  />
                )
              })}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200 bg-gray-50">
          <Button
            onClick={handleApplyFilters}
          >
            Apply Filters
          </Button>
          <Button
            variant="outline"
            onClick={handleResetFilters}
          >
            Reset All Filters
          </Button>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
        </div>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 