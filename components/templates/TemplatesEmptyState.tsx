'use client'

import { MessageSquare, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTemplatesContext } from './TemplatesContext'

interface TemplatesEmptyStateProps {
  hasFilters: boolean
}

export function TemplatesEmptyState({ hasFilters }: TemplatesEmptyStateProps) {
  const { dispatch } = useTemplatesContext()

  const handleCreateTemplate = () => {
    dispatch({ type: 'OPEN_CREATE_MODAL' })
  }

  return (
    <div className="text-center py-12">
      <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
      <p className="text-gray-600 mb-6">
        {hasFilters
          ? 'Try adjusting your search or filters.'
          : 'Get started by creating your first message template.'}
      </p>
      {!hasFilters && (
        <Button onClick={handleCreateTemplate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Your First Template
        </Button>
      )}
    </div>
  )
} 