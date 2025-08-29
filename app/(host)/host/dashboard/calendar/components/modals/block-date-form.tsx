'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useCalendar } from '../../contexts/calendar-context'
import { useBusinessCalendar } from '@/lib/hooks/use-business-calendar'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface BlockDateFormProps {
  onSuccess: () => void
}

export function BlockDateForm({ onSuccess }: BlockDateFormProps) {
  const { vehicles, selectedVehicleId } = useCalendar()
  const { blockVehicleDates, isBlockingDates } = useBusinessCalendar()
  
  const [formData, setFormData] = useState({
    vehicleId: selectedVehicleId !== 'all' ? selectedVehicleId : '',
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    blockReason: 'HOST' as 'HOST' | 'MAINTENANCE' | 'SYSTEM',
    reason: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.vehicleId || !formData.startDate || !formData.endDate) {
      toast.error('Please fill in all required fields')
      return
    }

    if (formData.endDate <= formData.startDate) {
      toast.error('End date must be after start date')
      return
    }

    try {
      await blockVehicleDates(
        formData.vehicleId,
        formData.startDate,
        formData.endDate,
        formData.blockReason,
        formData.reason || undefined
      )
      
      onSuccess()
      
      // Reset form
      setFormData({
        vehicleId: '',
        startDate: undefined,
        endDate: undefined,
        blockReason: 'HOST',
        reason: ''
      })
    } catch (error) {
      // Error is handled by the hook
      console.error('Failed to block dates:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="vehicle">Vehicle *</Label>
        <Select 
          value={formData.vehicleId} 
          onValueChange={(value) => setFormData(prev => ({ ...prev, vehicleId: value }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a vehicle" />
          </SelectTrigger>
          <SelectContent>
            {vehicles.map(vehicle => (
              <SelectItem key={vehicle.id} value={vehicle.id}>
                {vehicle.make} {vehicle.model} ({vehicle.year})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Date *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !formData.startDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.startDate ? format(formData.startDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={formData.startDate}
                onSelect={(date) => setFormData(prev => ({ ...prev, startDate: date }))}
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
                  "w-full justify-start text-left font-normal",
                  !formData.endDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.endDate ? format(formData.endDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={formData.endDate}
                onSelect={(date) => setFormData(prev => ({ ...prev, endDate: date }))}
                disabled={(date) => date < (formData.startDate || new Date())}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="blockReason">Block Reason *</Label>
        <Select 
          value={formData.blockReason} 
          onValueChange={(value: 'HOST' | 'MAINTENANCE' | 'SYSTEM') => 
            setFormData(prev => ({ ...prev, blockReason: value }))}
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
          onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onSuccess}>
          Cancel
        </Button>
        <Button type="submit" disabled={isBlockingDates}>
          {isBlockingDates ? 'Blocking...' : 'Block Dates'}
        </Button>
      </div>
    </form>
  )
} 