'use client'

import { useMemo } from 'react'
import { useTemplatesList, useTemplateCopy } from '@/lib/hooks/use-templates'
import { useTemplatesContext } from './TemplatesContext'
import { TemplatesHeader } from './TemplatesHeader'
import { TemplatesTabs } from './TemplatesTabs'
import { TemplatesFilters } from './TemplatesFilters'
import { TemplatesTable } from './TemplatesTable'
import { TemplatesEmptyState } from './TemplatesEmptyState'
import { ScheduleView } from './ScheduleView'
import { CreateTemplateModal } from './CreateTemplateModal'
import { DeleteConfirmationDialog } from './DeleteConfirmationDialog'

export function TemplatesPage() {
  const { state, dispatch } = useTemplatesContext()
  const { templates, isLoading, isError, error, refetch } = useTemplatesList()
  const { copyModalOpen, copyingTemplate, closeCopyModal } = useTemplateCopy()

  // Performance optimized filtering with memoization
  const filteredTemplates = useMemo(() => {
    return templates.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
                           template.messageBody.toLowerCase().includes(state.searchQuery.toLowerCase())
      
      const matchesCategory = state.selectedCategory === 'all' || template.category === state.selectedCategory
      const matchesTiming = state.selectedTiming === 'all' || template.timingConfig.event === state.selectedTiming
      
      return matchesSearch && matchesCategory && matchesTiming
    })
  }, [templates, state.searchQuery, state.selectedCategory, state.selectedTiming])

  const hasFilters = Boolean(state.searchQuery || state.selectedCategory !== 'all' || state.selectedTiming !== 'all')

  return (
    <div className="space-y-8">
      {/* Header */}
      <TemplatesHeader 
        filteredCount={filteredTemplates.length} 
        totalCount={templates.length} 
      />

      {/* Tabs */}
      <TemplatesTabs templatesCount={filteredTemplates.length} />

      {/* Filters */}
      {state.activeTab === 'templates' && <TemplatesFilters />}

      {/* Templates Table */}
      {state.activeTab === 'templates' && (
        <>
          {!isLoading && !isError && filteredTemplates.length === 0 ? (
            <TemplatesEmptyState hasFilters={hasFilters} />
          ) : (
            <TemplatesTable
              templates={filteredTemplates}
              isLoading={isLoading}
              isError={isError}
              error={error}
              onRetry={refetch}
            />
          )}
        </>
      )}

      {/* Schedule View */}
      {state.activeTab === 'schedule' && <ScheduleView />}

      {/* Modals */}
      <CreateTemplateModal 
        open={state.createModalOpen} 
        onOpenChange={(open) => {
          dispatch({ type: 'SET_CREATE_MODAL_OPEN', payload: open })
        }} 
      />

      {/* Edit Template Modal */}
      {state.editingTemplate && (
        <CreateTemplateModal 
          open={state.editModalOpen} 
          onOpenChange={(open) => {
            dispatch({ type: 'SET_EDIT_MODAL_OPEN', payload: open })
          }}
          editingTemplate={state.editingTemplate}
        />
      )}

      {/* Copy Template Modal */}
      {copyingTemplate && (
        <CreateTemplateModal 
          open={copyModalOpen} 
          onOpenChange={closeCopyModal}
          copyingTemplate={copyingTemplate}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog />
    </div>
  )
} 