'use client'

import { Search, Filter } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTemplatesContext } from './TemplatesContext'

const TIME_FILTER_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'this-week', label: 'This Week' },
  { value: 'next-week', label: 'Next Week' },
  { value: 'this-month', label: 'This Month' },
]

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'SENT', label: 'Sent' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export function ScheduledTemplatesFilters() {
  const { state, dispatch } = useTemplatesContext()

  const handleSearchChange = (value: string) => {
    dispatch({ type: 'SET_SCHEDULED_SEARCH_QUERY', payload: value })
  }

  const handleTimeFilterChange = (value: string) => {
    dispatch({ type: 'SET_SELECTED_TIME_FILTER', payload: value })
  }

  const handleStatusFilterChange = (value: string) => {
    dispatch({ type: 'SET_SELECTED_STATUS_FILTER', payload: value })
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by renter name, booking ID, or template..."
            value={state.scheduledSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 bg-white border-gray-300 rounded-md focus:border-gray-400 focus:ring-gray-400"
          />
        </div>

        {/* All Time Dropdown */}
        <Select value={state.selectedTimeFilter} onValueChange={handleTimeFilterChange}>
          <SelectTrigger className="w-40 bg-white border-blue-500 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500">
            <SelectValue placeholder="All Time" />
          </SelectTrigger>
          <SelectContent>
            {TIME_FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* All Status Dropdown */}
        <Select value={state.selectedStatusFilter} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-40 bg-white border-gray-300 rounded-md shadow-sm">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Filter Icon */}
        <div className="flex items-center justify-center w-8 h-8">
          <Filter className="h-4 w-4 text-gray-500" />
        </div>
      </div>
    </div>
  )
} 