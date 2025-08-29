'use client'

import React, { useState, useRef } from 'react'
import { Plus, Upload } from 'lucide-react'
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalTrigger,
} from '@/components/ui/responsive-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useVehicleMaintenance } from '@/lib/hooks/use-maintenance'
import { MaintenanceTaskType } from '@/lib/services/api/models/maintenance.models'

// Maintenance task options data
const MAINTENANCE_TASK_OPTIONS = [
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_OIL_CHANGE',
    label: 'Oil Change',
    config: {
      dueInMiles: 5000,
      dueInDays: 30,
      lastOdometerReading: 0,
      serviceLocation: '',
      cost: 0,
      snooze: false,
    }
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_TIRE_ROTATION',
    label: 'Tire Rotation'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_BRAKE_INSPECTION',
    label: 'Brake Inspection'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_BRAKE_PAD_REPLACEMENT',
    label: 'Brake Pad Replacement'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_BATTERY_REPLACEMENT',
    label: 'Battery Replacement'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_AIR_FILTER_REPLACEMENT',
    label: 'Air Filter Replacement'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_CABIN_AIR_FILTER_REPLACEMENT',
    label: 'Cabin Air Filter Replacement'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_SPARK_PLUG_REPLACEMENT',
    label: 'Spark Plug Replacement'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_COOLANT_FLUSH',
    label: 'Coolant Flush'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_TRANSMISSION_FLUID_CHANGE',
    label: 'Transmission Fluid Change'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_POWER_STEERING_FLUID_CHANGE',
    label: 'Power Steering Fluid Change'
  },
  {
    category: 'ESSENTIAL_TASK',
    key: 'ESSENTIAL_TASK_BRAKE_FLUID_FLUSH',
    label: 'Brake Fluid Flush'
  },
  {
    category: 'TIRE_AND_SUSPENSION',
    key: 'TIRE_AND_SUSPENSION_TIRE_REPLACEMENT',
    label: 'Tire Replacement'
  },
  {
    category: 'TIRE_AND_SUSPENSION',
    key: 'TIRE_AND_SUSPENSION_WHEEL_ALIGNMENT',
    label: 'Wheel Alignment'
  },
  {
    category: 'TIRE_AND_SUSPENSION',
    key: 'TIRE_AND_SUSPENSION_TIRE_BALANCING',
    label: 'Tire Balancing'
  },
  {
    category: 'TIRE_AND_SUSPENSION',
    key: 'TIRE_AND_SUSPENSION_SUSPENSION_CHECK',
    label: 'Suspension Check'
  },
  {
    category: 'FLUIDS_AND_FILTERS',
    key: 'FLUIDS_AND_FILTERS_FUEL_FILTER_REPLACEMENT',
    label: 'Fuel Filter Replacement'
  },
  {
    category: 'FLUIDS_AND_FILTERS',
    key: 'FLUIDS_AND_FILTERS_DIFFERENTIAL_FLUID_CHANGE',
    label: 'Differential Fluid Change'
  },
  {
    category: 'FLUIDS_AND_FILTERS',
    key: 'FLUIDS_AND_FILTERS_WINDSHIELD_WASHER_FLUID_TOP_UP',
    label: 'Windshield Washer Fluid Top-Up'
  },
  {
    category: 'GENERAL_SERVICE',
    key: 'GENERAL_SERVICE_ANNUAL_INSPECTION',
    label: 'Annual Inspection'
  },
  {
    category: 'GENERAL_SERVICE',
    key: 'GENERAL_SERVICE_SCHEDULED_MAINTENANCE_30K_60K_90K',
    label: 'Scheduled Maintenance (30K/60K/90K)'
  },
  {
    category: 'GENERAL_SERVICE',
    key: 'GENERAL_SERVICE_MULTI_POINT_INSPECTION',
    label: 'Multi-Point Inspection'
  },
  {
    category: 'OTHER',
    key: 'OTHER_CHECK_ENGINE_LIGHT_DIAGNOSIS',
    label: 'Check Engine Light Diagnosis'
  },
  {
    category: 'OTHER',
    key: 'OTHER_VEHICLE_DETAIL_CLEANING',
    label: 'Vehicle Detail / Cleaning'
  },
  {
    category: 'OTHER',
    key: 'OTHER_SOFTWARE_FIRMWARE_UPDATE',
    label: 'Software/Firmware Update'
  }
]

// Group tasks by category for better UX
const GROUPED_TASKS = MAINTENANCE_TASK_OPTIONS.reduce((acc, task) => {
  if (!acc[task.category]) {
    acc[task.category] = []
  }
  acc[task.category].push(task)
  return acc
}, {} as Record<string, typeof MAINTENANCE_TASK_OPTIONS>)

// Category labels for display
const CATEGORY_LABELS = {
  ESSENTIAL_TASK: 'Essential Tasks',
  TIRE_AND_SUSPENSION: 'Tire & Suspension',
  FLUIDS_AND_FILTERS: 'Fluids & Filters', 
  GENERAL_SERVICE: 'General Service',
  OTHER: 'Other'
}

interface AddMaintenanceTaskModalProps {
  vehicleId: string
}

export default function AddMaintenanceTaskModal({ vehicleId }: AddMaintenanceTaskModalProps) {
  const [open, setOpen] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const { createMaintenance } = useVehicleMaintenance(vehicleId)

  const [formData, setFormData] = useState({
    taskType: '',
    dueInMiles: '',
    dueInDays: '',
    lastOdometerReading: '',
    serviceLocation: '',
    cost: '',
    isRecurring: false,
    recurringMiles: '',
    recurringDays: '',
    notes: '',
    receipt: null as File | null,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const taskType = formData.taskType as MaintenanceTaskType

    createMaintenance({
      taskType,
      dueInMiles: formData.dueInMiles ? parseInt(formData.dueInMiles, 10) : undefined,
      dueInDays: formData.dueInDays ? parseInt(formData.dueInDays, 10) : undefined,
      lastOdometerReading: formData.lastOdometerReading
        ? parseInt(formData.lastOdometerReading, 10)
        : undefined,
      isRecurring: formData.isRecurring,
      repeatEveryMiles:
        formData.isRecurring && formData.recurringMiles
          ? parseInt(formData.recurringMiles, 10)
          : undefined,
      repeatEveryDays:
        formData.isRecurring && formData.recurringDays
          ? parseInt(formData.recurringDays, 10)
          : undefined,
      notes: formData.notes,
    })

    setOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      taskType: '',
      dueInMiles: '',
      dueInDays: '',
      lastOdometerReading: '',
      serviceLocation: '',
      cost: '',
      isRecurring: false,
      recurringMiles: '',
      recurringDays: '',
      notes: '',
      receipt: null,
    })
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string) => (value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData((prev) => ({ ...prev, receipt: file }))
    }
  }

  return (
    <ResponsiveModal open={open} onOpenChange={setOpen}>
      <ResponsiveModalTrigger asChild>
        <Button className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-1" />
          Add New Task
        </Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <ResponsiveModalHeader className="relative z-50">
          <ResponsiveModalTitle>Add Maintenance Task</ResponsiveModalTitle>
        </ResponsiveModalHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6 relative z-50">
          {/* Task Type */}
          <div className="space-y-2">
            <Label htmlFor="taskType" className="flex items-center text-sm font-medium text-gray-700">
              📋 Task Type
            </Label>
            <Select value={formData.taskType} onValueChange={handleSelectChange('taskType')} required>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Select a maintenance task" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(GROUPED_TASKS).map(([category, tasks]) => (
                  <div key={category}>
                    <div className="px-2 py-1.5 text-sm font-semibold text-gray-900 bg-gray-50">
                      {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]}
                    </div>
                    {tasks.map((task) => (
                      <SelectItem key={task.key} value={task.key}>
                        {task.label}
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Due In - Miles, Days, and Odometer */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dueInMiles" className="text-sm font-medium text-gray-700">
                Due in Miles
              </Label>
              <Input
                id="dueInMiles"
                name="dueInMiles"
                type="number"
                value={formData.dueInMiles}
                onChange={handleInputChange}
                placeholder="e.g., 500"
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueInDays" className="text-sm font-medium text-gray-700">
                Due in Days
              </Label>
              <Input
                id="dueInDays"
                name="dueInDays"
                type="number"
                value={formData.dueInDays}
                onChange={handleInputChange}
                placeholder="e.g., 14"
                className="bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastOdometerReading" className="text-sm font-medium text-gray-700">
                Odometer
              </Label>
              <Input
                id="lastOdometerReading"
                name="lastOdometerReading"
                type="number"
                value={formData.lastOdometerReading}
                onChange={handleInputChange}
                placeholder="e.g., 60000"
                className="bg-white"
              />
            </div>
          </div>

          {/* Service Location */}
          <div className="space-y-2">
            <Label
              htmlFor="serviceLocation"
              className="flex items-center text-sm font-medium text-gray-700"
            >
              📍 Service Location
            </Label>
            <Input
              id="serviceLocation"
              name="serviceLocation"
              value={formData.serviceLocation}
              onChange={handleInputChange}
              placeholder="e.g., Jiffy Lube"
              required
              className="bg-white"
            />
          </div>

          {/* Estimated Cost */}
          <div className="space-y-2">
            <Label htmlFor="cost" className="flex items-center text-sm font-medium text-gray-700">
              💲 Estimated Cost
            </Label>
            <Input
              id="cost"
              name="cost"
              type="number"
              step="0.01"
              value={formData.cost}
              onChange={handleInputChange}
              placeholder="e.g., 75.50"
              required
              className="bg-white"
            />
          </div>

          {/* Recurring Task */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isRecurring"
                checked={formData.isRecurring}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isRecurring: !!checked }))}
              />
              <Label htmlFor="isRecurring" className="flex items-center text-sm font-medium text-gray-700">
                🔄 Recurring Task
              </Label>
            </div>

            {formData.isRecurring && (
              <div className="grid grid-cols-2 gap-4 pl-6">
                <div className="space-y-2">
                  <Label htmlFor="recurringMiles" className="text-sm font-medium text-gray-700">
                    Repeat every (miles)
                  </Label>
                  <Input
                    id="recurringMiles"
                    name="recurringMiles"
                    type="number"
                    value={formData.recurringMiles}
                    onChange={handleInputChange}
                    placeholder="e.g., 5000"
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recurringDays" className="text-sm font-medium text-gray-700">
                    Repeat every (days)
                  </Label>
                  <Input
                    id="recurringDays"
                    name="recurringDays"
                    type="number"
                    value={formData.recurringDays}
                    onChange={handleInputChange}
                    placeholder="e.g., 90"
                    className="bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
              Notes
            </Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="e.g., Using synthetic oil"
              rows={3}
              className="bg-white"
            />
          </div>

          {/* Upload Receipt */}
          <div className="space-y-2">
            <Label className="flex items-center text-sm font-medium text-gray-700">
              📎 Upload Receipt (Optional)
            </Label>
            <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="flex flex-col items-center">
                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                <div className="text-blue-600 font-medium">Upload a file</div>
                <div className="text-gray-500 text-sm">or drag and drop</div>
                <div className="text-gray-400 text-xs mt-1">
                  PDF, PNG, JPG up to 10MB
                </div>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  aria-label="Upload receipt file"
                />
              </div>
              {formData.receipt && (
                <div className="mt-2 text-sm text-green-600">
                  File selected: {formData.receipt.name}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </ResponsiveModalContent>
    </ResponsiveModal>
  )
} 