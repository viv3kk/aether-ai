'use client'

import { Car, Clock } from 'lucide-react'
import { CategoryUseCaseChip } from './CategoryUseCaseChip'
import { TemplateActions } from './TemplateActions'
import type { MessageTemplateDTO } from '@/lib/services/api/models/templates.models'

interface TemplateRowProps {
  template: MessageTemplateDTO
}

export function TemplateRow({ template }: TemplateRowProps) {
  const formatTimeOffset = (config: { timeOffSet: number; unit: string }) => {
    return `${config.timeOffSet} ${config.unit.toLowerCase()}`
  }

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, React.ReactNode> = {
      'TRIP_START': <Car className="h-3 w-3 mr-1" />,
      'TRIP_END': <Car className="h-3 w-3 mr-1" />,
      'CHECK_IN': <Clock className="h-3 w-3 mr-1" />,
      'CHECK_OUT': <Clock className="h-3 w-3 mr-1" />,
      'REMINDER': <Clock className="h-3 w-3 mr-1" />,
      'INVOICE': <Clock className="h-3 w-3 mr-1" />,
      'CUSTOM': <Car className="h-3 w-3 mr-1" />
    }
    return icons[category] || <Car className="h-3 w-3 mr-1" />
  }

  const getUseCaseIcon = (useCase: string) => {
    const icons: Record<string, React.ReactNode> = {
      'STANDARD': <Car className="h-3 w-3 mr-1" />,
      'TRIP_REMOE_UNLOCK': <Car className="h-3 w-3 mr-1" />,
      'AIRTPORT_DELIVERY': <Car className="h-3 w-3 mr-1" />,
      'CUSTOM_DELIVERY': <Car className="h-3 w-3 mr-1" />,
      'KEY_HANDOFF_INSTRUCTIONS': <Car className="h-3 w-3 mr-1" />,
      'EARLY_RETURN': <Car className="h-3 w-3 mr-1" />,
      'TRIP_END': <Car className="h-3 w-3 mr-1" />,
      'OTHER': <Car className="h-3 w-3 mr-1" />
    }
    return icons[useCase] || <Car className="h-3 w-3 mr-1" />
  }

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div>
          <div className="text-sm font-medium text-gray-900">
            {template.name}
          </div>
          <div className="text-sm text-gray-500 truncate max-w-xs">
            {template.messageBody}
          </div>
        </div>
      </td>
      
      <td className="px-6 py-4">
        <CategoryUseCaseChip
          category={template.category}
          useCase={template.useCase}
          categoryIcon={getCategoryIcon(template.category)}
          useCaseIcon={getUseCaseIcon(template.useCase)}
        />
      </td>
      
      <td className="px-6 py-4">
        <div className="flex items-center text-sm text-gray-900">
          <Car className="h-4 w-4 mr-2 text-gray-500" />
          {!template.vehicles || template.vehicles.length === 0 
            ? 'All vehicles' 
            : `${template.vehicles.length} vehicle(s)`
          }
        </div>
      </td>
      
      <td className="px-6 py-4">
        <div className="flex items-center text-sm text-gray-900">
          <Clock className="h-4 w-4 mr-2 text-gray-500" />
          {formatTimeOffset(template.timingConfig)}
        </div>
      </td>
      
      <td className="px-6 py-4 text-sm text-gray-500">
        {new Date(template.updatedAt).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        })}
      </td>
      
      <td className="px-6 py-4">
        <TemplateActions template={template} />
      </td>
    </tr>
  )
} 