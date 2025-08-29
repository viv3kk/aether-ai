'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalDescription
} from '@/components/ui/responsive-modal'

interface VehicleUploadCongratsModalProps {
  isOpen: boolean
  onClose: () => void
  onContinue: () => void
}

export function VehicleUploadCongratsModal({ isOpen, onClose, onContinue }: VehicleUploadCongratsModalProps) {
  // Debug rendering
  useEffect(() => {
    console.log('VehicleUploadCongratsModal rendered with isOpen:', isOpen)
  }, [isOpen])
  
  return (
    <ResponsiveModal open={isOpen} onOpenChange={open => {
      console.log('ResponsiveModal onOpenChange:', { was: isOpen, now: open })
      if (!open) onClose()
    }}>
      <ResponsiveModalContent>
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Congratulations!</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            Your vehicle onboarding is complete. You can now proceed to set up payments.
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>
        <div className="p-6 text-center">
          <Button onClick={onContinue} className="w-full">Continue to Stripe Setup</Button>
        </div>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 