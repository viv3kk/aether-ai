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
import { FILTER_OPTIONS } from '@/lib/constants'

export function TemplatesFilters() {
  const { state, dispatch } = useTemplatesContext()

  const handleSearchChange = (value: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: value })
  }

  const handleCategoryChange = (value: string) => {
    dispatch({ type: 'SET_SELECTED_CATEGORY', payload: value })
  }

  const handleTimingChange = (value: string) => {
    dispatch({ type: 'SET_SELECTED_TIMING', payload: value })
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search templates by name or content..."
            value={state.searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 bg-white border-gray-300 rounded-md focus:border-gray-400 focus:ring-gray-400"
          />
        </div>

        {/* All Categories Dropdown */}
        <Select value={state.selectedCategory} onValueChange={handleCategoryChange}>
          <SelectTrigger className="w-40 bg-white border-gray-300 rounded-md shadow-sm">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            {FILTER_OPTIONS.categories.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* All Timing Dropdown */}
        <Select value={state.selectedTiming} onValueChange={handleTimingChange}>
          <SelectTrigger className="w-40 bg-white border-blue-500 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500">
            <SelectValue placeholder="All Timing" />
          </SelectTrigger>
          <SelectContent>
            {FILTER_OPTIONS.timingEvents.map((timing) => (
              <SelectItem key={timing.value} value={timing.value}>
                {timing.label}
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