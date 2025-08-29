import React from 'react'
import { useCalendar } from '../../contexts/calendar-context'
import { Car } from 'lucide-react'

export function VehicleSelect() {
  const { vehicles, selectedVehicleId, setSelectedVehicleId } = useCalendar()

  return (
    <div className="flex items-center gap-2">
      <Car className="size-4 text-gray-500" />
      <select 
        value={selectedVehicleId} 
        onChange={(e) => setSelectedVehicleId(e.target.value)}
        className="border border-gray-300 rounded px-2 py-1 text-sm"
        aria-label="Select vehicle"
      >
        <option value="all">All Vehicles</option>
        {vehicles.map(vehicle => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicle.name} ({vehicle.licensePlate})
          </option>
        ))}
      </select>
    </div>
  )
} 