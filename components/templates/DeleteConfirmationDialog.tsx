'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useTemplatesContext } from './TemplatesContext'
import { useTemplates } from '@/lib/hooks/use-templates'
import { toast } from 'sonner'

export function DeleteConfirmationDialog() {
  const { state, dispatch } = useTemplatesContext()
  const { deleteTemplateAsync, isDeleting } = useTemplates()

  const handleConfirmDelete = async () => {
    if (!state.deletingTemplate) return

    try {
      await deleteTemplateAsync(state.deletingTemplate.id)
      toast.success('Template deleted successfully!')
      dispatch({ type: 'CLOSE_DELETE_MODAL' })
    } catch (error) {
      toast.error('Failed to delete template. Please try again.')
      console.error('Delete error:', error)
    }
  }

  const handleCancelDelete = () => {
    dispatch({ type: 'CLOSE_DELETE_MODAL' })
  }

  return (
    <Dialog open={state.deleteModalOpen} onOpenChange={(open) => {
      if (!open) dispatch({ type: 'CLOSE_DELETE_MODAL' })
    }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Template</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{state.deletingTemplate?.name}"? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancelDelete} disabled={isDeleting}>
            Cancel
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleConfirmDelete} 
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Template'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 