'use client'

import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from '@/components/ui/responsive-modal'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

interface VehicleData {
  make?: string
  model?: string
  modelYear?: string
  trim?: string
  bodyType?: string
}

interface VinConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  vehicleData: VehicleData | null
  vin: string
  isLoading?: boolean
}

export function VinConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  vehicleData,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  vin,
  isLoading
}: VinConfirmationModalProps) {
  return (
    <ResponsiveModal open={isOpen} onOpenChange={onClose}>
      <ResponsiveModalContent className="max-w-md">
        <ResponsiveModalHeader>
          <ResponsiveModalTitle className="text-xl text-center">
            Is this your car?
          </ResponsiveModalTitle>
        </ResponsiveModalHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <div className="flex flex-col space-y-1.5">
              <label className="text-sm font-medium text-gray-500">
                Make & Model
              </label>
              <div className="text-base border rounded-md px-3 py-2 bg-gray-50">
                {vehicleData?.modelYear} {vehicleData?.make} {vehicleData?.model}
              </div>
            </div>
            
            <div className="flex flex-col space-y-1.5">
              <label className="text-sm font-medium text-gray-500">
                Body Type
              </label>
              <div className="text-base border rounded-md px-3 py-2 bg-gray-50">
                {vehicleData?.bodyType || 'Not available'}
              </div>
            </div>
            
            <div className="flex flex-col space-y-1.5">
              <label className="text-sm font-medium text-gray-500">
                Trim and Style
              </label>
              <div className="text-base border rounded-md px-3 py-2 bg-gray-50">
                {vehicleData?.trim || 'Not available'}
              </div>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={isLoading}
            >
              Back
            </Button>
            <Button 
              className="flex-1"
              onClick={onConfirm}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Confirming...
                </>
              ) : (
                'Confirm'
              )}
            </Button>
          </div>
        </div>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 