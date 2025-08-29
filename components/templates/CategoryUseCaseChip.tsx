'use client'

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CategoryUseCaseChipProps {
  category: string
  useCase: string
  categoryIcon: ReactNode
  useCaseIcon: ReactNode
  className?: string
  showTooltip?: boolean
}

export function CategoryUseCaseChip({
  category,
  useCase,
  categoryIcon,
  useCaseIcon,
  className = "",
  showTooltip = true
}: CategoryUseCaseChipProps) {
  const categoryText = category.replace('_', ' ')
  const useCaseText = useCase.replace('_', ' ')
  const tooltipText = `${categoryText} • ${useCaseText}`

  return (
    <div 
      className={cn(
        "inline-flex items-center rounded-full border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow whitespace-nowrap overflow-hidden w-48 h-8",
        className
      )}
      role="group"
      aria-label={tooltipText}
      title={showTooltip ? tooltipText : undefined}
    >
      {/* Category Half */}
      <div className="flex items-center px-2 py-1 rounded-l-full border-r border-gray-300 bg-white w-1/2 min-w-0">
        <span className="text-gray-600 mr-1 flex-shrink-0">
          {categoryIcon}
        </span>
        <span 
          className="text-[8px] font-medium text-gray-900 truncate"
          title={showTooltip ? categoryText : undefined}
        >
          {categoryText}
        </span>
      </div>
      
      {/* Use Case Half */}
      <div className="flex items-center px-2 py-1 rounded-r-full w-1/2 min-w-0">
        <span className="text-gray-600 mr-1 flex-shrink-0">
          {useCaseIcon}
        </span>
        <span 
          className="text-[8px] font-medium text-gray-900 truncate"
          title={showTooltip ? useCaseText : undefined}
        >
          {useCaseText}
        </span>
      </div>
    </div>
  )
} 