'use client'

import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TemplateRow } from './TemplateRow'
import type { MessageTemplateDTO } from '@/lib/services/api/models/templates.models'

interface TemplatesTableProps {
  templates: MessageTemplateDTO[]
  isLoading: boolean
  isError: boolean
  error?: Error | null
  onRetry: () => void
}

export function TemplatesTable({ 
  templates, 
  isLoading, 
  isError, 
  error, 
  onRetry 
}: TemplatesTableProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading templates...</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <MessageSquare className="h-12 w-12 text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load templates</h3>
        <p className="text-gray-600 mb-4">
          {error?.message || 'An error occurred while loading templates.'}
        </p>
        <Button onClick={onRetry} variant="outline">
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                TEMPLATE NAME
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                CATEGORY & USE CASE
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                APPLIED VEHICLES
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SEND TIMING
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                LAST EDITED
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ACTIONS
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {templates.map((template) => (
              <TemplateRow key={template.id} template={template} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
} 