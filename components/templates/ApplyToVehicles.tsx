'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Car } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { useBusinessVehicles } from '@/lib/hooks/use-business-vehicles'
import { cn } from '@/lib/utils'

interface ApplyToVehiclesProps {
  selectedVehicleIds: string[]
  onVehicleSelectionChange: (vehicleIds: string[]) => void
  className?: string
}

export function ApplyToVehicles({ 
  selectedVehicleIds, 
  onVehicleSelectionChange,
  className = ""
}: ApplyToVehiclesProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { vehicles, isLoading, isError } = useBusinessVehicles()

  const handleSelectAll = () => {
    if (selectedVehicleIds.length === vehicles.length) {
      // If all are selected, deselect all
      onVehicleSelectionChange([])
    } else {
      // Select all vehicles
      onVehicleSelectionChange(vehicles.map(vehicle => vehicle.id))
    }
  }

  const handleVehicleToggle = (vehicleId: string) => {
    const newSelection = selectedVehicleIds.includes(vehicleId)
      ? selectedVehicleIds.filter(id => id !== vehicleId)
      : [...selectedVehicleIds, vehicleId]
    onVehicleSelectionChange(newSelection)
  }

  const getDisplayText = () => {
    if (selectedVehicleIds.length === 0) {
      return 'All vehicles'
    } else if (selectedVehicleIds.length === vehicles.length) {
      return 'All vehicles'
    } else if (selectedVehicleIds.length === 1) {
      const vehicle = vehicles.find(v => v.id === selectedVehicleIds[0])
      return vehicle ? `${vehicle.modelYear} ${vehicle.make} ${vehicle.model}` : '1 vehicle selected'
    } else {
      return `${selectedVehicleIds.length} vehicles selected`
    }
  }

  const isAllSelected = selectedVehicleIds.length === vehicles.length && vehicles.length > 0

  if (isLoading) {
    return (
      <div className={`space-y-2 ${className}`}>
        <Label className="text-sm font-medium">Apply To Vehicles</Label>
        <div className="flex items-center p-3 border border-gray-300 rounded-md bg-gray-50">
          <Car className="h-4 w-4 mr-2 text-gray-400" />
          <span className="text-gray-500">Loading vehicles...</span>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={`space-y-2 ${className}`}>
        <Label className="text-sm font-medium">Apply To Vehicles</Label>
        <div className="flex items-center p-3 border border-red-300 rounded-md bg-red-50">
          <Car className="h-4 w-4 mr-2 text-red-400" />
          <span className="text-red-600">Failed to load vehicles</span>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="text-sm font-medium">Apply To Vehicles</Label>
      
      <div className="space-y-2">
        {/* Main dropdown trigger */}
        <Button
          variant="outline"
          className={cn(
            "w-full justify-between p-3 h-auto",
            isExpanded && "border-blue-500 bg-blue-50"
          )}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center">
            <Car className="h-4 w-4 mr-2 text-gray-600" />
            <span className="text-left">{getDisplayText()}</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-gray-600" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-600" />
          )}
        </Button>

        {/* Expanded content */}
        {isExpanded && (
          <div className="border border-gray-200 rounded-md bg-white p-3 space-y-3">
            {/* Select All option */}
            <div className="flex items-center space-x-2 pb-2 border-b">
              <Checkbox
                id="select-all"
                checked={isAllSelected}
                onCheckedChange={handleSelectAll}
              />
              <label 
                htmlFor="select-all" 
                className="text-sm font-medium text-blue-600 cursor-pointer hover:text-blue-700"
              >
                Select All Vehicles
              </label>
            </div>

            {/* Individual vehicles */}
            <div className="space-y-2">
              {vehicles.map((vehicle) => (
                <div key={vehicle.id} className="flex items-start space-x-3 p-2 rounded hover:bg-gray-50">
                  <Checkbox
                    id={`vehicle-${vehicle.id}`}
                    checked={selectedVehicleIds.includes(vehicle.id)}
                    onCheckedChange={() => handleVehicleToggle(vehicle.id)}
                    className="mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <label 
                      htmlFor={`vehicle-${vehicle.id}`}
                      className="text-sm font-medium text-gray-900 cursor-pointer block"
                    >
                      {vehicle.modelYear} {vehicle.make} {vehicle.model}
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      {vehicle.trim || 'No trim'} • {vehicle.vehicleStatus}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="text-sm text-gray-500">
        Select which vehicles this template applies to. Leave empty to apply to all vehicles.
      </p>
    </div>
  )
} 