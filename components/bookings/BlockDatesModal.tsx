import React, { useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ResponsiveModal, ResponsiveModalContent, ResponsiveModalHeader, ResponsiveModalTitle } from '@/components/ui/responsive-modal'
import { useBusinessCalendar } from '@/lib/hooks/use-business-calendar'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface VehicleInfo {
  id: string
  make?: string
  model?: string
  modelYear?: string | number
}

type BlockReason = 'HOST' | 'MAINTENANCE' | 'SYSTEM'

interface BlockDatesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vehicle: VehicleInfo
}

export function BlockDatesModal({ open, onOpenChange, vehicle }: BlockDatesModalProps) {
  const { blockVehicleDates, isBlockingDates } = useBusinessCalendar()
  const [formData, setFormData] = useState<{
    startDate: Date | undefined
    endDate: Date | undefined
    blockReason: BlockReason
    reason: string
  }>({
    startDate: undefined,
    endDate: undefined,
    blockReason: 'HOST',
    reason: ''
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!vehicle?.id || !formData.startDate || !formData.endDate) {
      toast.error('Please fill in all required fields')
      return
    }
    if (formData.endDate <= formData.startDate) {
      toast.error('End date must be after start date')
      return
    }
    try {
      await blockVehicleDates(
        vehicle.id,
        formData.startDate,
        formData.endDate,
        formData.blockReason,
        formData.reason || undefined
      )
      onOpenChange(false)
      setFormData({
        startDate: undefined,
        endDate: undefined,
        blockReason: 'HOST',
        reason: ''
      })
      toast.success('Dates blocked successfully')
    } catch (error) {
      // Error handled by hook
      console.error('Failed to block dates:', error)
    }
  }

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange}>
      <ResponsiveModalContent side="top">
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Block Vehicle Dates</ResponsiveModalTitle>
        </ResponsiveModalHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Vehicle *</Label>
            <div className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-700 text-sm">
              {vehicle ? `${vehicle.modelYear || ''} ${vehicle.make || ''} ${vehicle.model || ''}` : 'Unknown Vehicle'}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.startDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.startDate ? format(formData.startDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.startDate}
                    onSelect={(date: Date | undefined) => setFormData(prev => ({ ...prev, startDate: date }))}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>End Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !formData.endDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.endDate ? format(formData.endDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.endDate}
                    onSelect={(date: Date | undefined) => setFormData(prev => ({ ...prev, endDate: date }))}
                    disabled={(date) => date < (formData.startDate || new Date())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Block Reason *</Label>
            <Select
              value={formData.blockReason}
              onValueChange={(value: BlockReason) => setFormData(prev => ({ ...prev, blockReason: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="HOST">Host Personal Use</SelectItem>
                <SelectItem value="MAINTENANCE">Vehicle Maintenance</SelectItem>
                <SelectItem value="SYSTEM">System Block</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Additional Details</Label>
            <Textarea
              id="reason"
              placeholder="Optional: Provide additional details about the block"
              value={formData.reason}
              onChange={e => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              rows={3}
            />
          </div>
          <div className="flex items-center justify-end space-x-4 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={isBlockingDates}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isBlockingDates}
            >
              {isBlockingDates ? 'Blocking...' : 'Block Dates'}
            </Button>
          </div>
        </form>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 