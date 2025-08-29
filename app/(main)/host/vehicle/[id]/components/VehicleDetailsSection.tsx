'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { BusinessVehicleDetails } from '@/lib/services/api/models/vehicle.models'
import { ArrowRight, Check, X, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from "sonner"

interface VehicleDetailsSectionProps {
  vehicle: BusinessVehicleDetails
}

export function VehicleDetailsSection({ vehicle }: VehicleDetailsSectionProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Editable fields state
  const [selectedType, setSelectedType] = useState(vehicle.vehicleType)
  const [selectedTransmission, setSelectedTransmission] = useState(vehicle.transmissionType)
  const [selectedFuel, setSelectedFuel] = useState(vehicle.fuelType)
  
  // Sample options (in a real app, these would come from the backend)
  const vehicleTypes = ['Sedan', 'SUV', 'Truck', 'Coupe', 'Convertible', 'Van']
  const transmissionTypes = ['Automatic', 'Manual', 'Semi-automatic']
  const fuelTypes = ['Gasoline', 'Diesel', 'Electric', 'Hybrid']

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // In a real implementation, you would send the updated data to your API
      console.log('Updated vehicle details:', {
        vehicleType: selectedType,
        transmissionType: selectedTransmission,
        fuelType: selectedFuel
      })
      
      toast.success('Vehicle details updated successfully')
      setIsEditing(false)
    } catch (error) {  // eslint-disable-line @typescript-eslint/no-unused-vars
      toast.error('Failed to update vehicle details')
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleCancel = () => {
    // Reset to original values
    setSelectedType(vehicle.vehicleType)
    setSelectedTransmission(vehicle.transmissionType)
    setSelectedFuel(vehicle.fuelType)
    setIsEditing(false)
  }

  // Radio button component for consistent styling
  const RadioButton = ({ 
    name, 
    value, 
    checked, 
    onChange 
  }: { 
    name: string; 
    value: string; 
    checked: boolean; 
    onChange: (value: string) => void 
  }) => (
    <label className={`flex items-center p-2 px-3 rounded-md cursor-pointer border ${checked ? 'bg-primary/10 border-primary' : 'border-gray-200 hover:bg-gray-50'}`}>
      <input 
        type="radio" 
        name={name}
        value={value}
        checked={checked} 
        onChange={() => onChange(value)}
        className="w-4 h-4 text-primary"
      />
      <span className="ml-2">{value}</span>
    </label>
  )

  if (isEditing) {
    return (
      <Card className="p-5 h-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Edit Vehicle Details</h2>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleCancel}
              disabled={isSaving}
            >
              <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
            <Button 
              size="sm"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-1" /> Save
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Vehicle Type */}
          <div className="space-y-3">
            <h3 className="font-medium">Vehicle Type</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {vehicleTypes.map(type => (
                <RadioButton 
                  key={type}
                  name="vehicleType"
                  value={type}
                  checked={selectedType === type}
                  onChange={setSelectedType}
                />
              ))}
            </div>
          </div>
          
          {/* Transmission Type */}
          <div className="space-y-3">
            <h3 className="font-medium">Transmission Type</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {transmissionTypes.map(type => (
                <RadioButton 
                  key={type}
                  name="transmissionType"
                  value={type}
                  checked={selectedTransmission === type}
                  onChange={setSelectedTransmission}
                />
              ))}
            </div>
          </div>
          
          {/* Fuel Type */}
          <div className="space-y-3">
            <h3 className="font-medium">Fuel Type</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {fuelTypes.map(type => (
                <RadioButton 
                  key={type}
                  name="fuelType"
                  value={type}
                  checked={selectedFuel === type}
                  onChange={setSelectedFuel}
                />
              ))}
            </div>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-5 h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Vehicle Details</h2>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex items-center gap-1"
          onClick={handleEdit}
        >
          Edit <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-2">
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Make:</span>
          <span>{vehicle.make}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Model:</span>
          <span>{vehicle.model}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Year:</span>
          <span>{vehicle.modelYear}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Trim:</span>
          <span>{vehicle.trim || 'N/A'}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Type:</span>
          <span className="font-medium text-primary">{selectedType}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Transmission:</span>
          <span className="font-medium text-primary">{selectedTransmission}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">Fuel Type:</span>
          <span className="font-medium text-primary">{selectedFuel}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">VIN:</span>
          <span>{vehicle.vin}</span>
        </p>
        <p className="grid grid-cols-2">
          <span className="text-gray-500">License Plate:</span>
          <span>{vehicle.licensePlateNumber} ({vehicle.licensePlateState})</span>
        </p>
      </div>
    </Card>
  )
} 