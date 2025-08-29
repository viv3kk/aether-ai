'use client'

import React from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { type FilterConfig } from '@/lib/constants'
import { DateRangePicker } from './DateRangePicker'
import { DateRange } from 'react-day-picker'

type FilterValue = string | { min: string; max: string } | DateRange | undefined

interface FilterFieldRendererProps {
  config: FilterConfig
  value: FilterValue
  onChange: (value: FilterValue) => void
}

export function FilterFieldRenderer({ config, value, onChange }: FilterFieldRendererProps) {
  const renderField = () => {
    switch (config.type) {
      case 'text':
        return (
          <Input
            id={config.key}
            placeholder={typeof config.placeholder === 'string' ? config.placeholder : ''}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            className="h-10"
          />
        )

      case 'select':
        return (
          <Select value={typeof value === 'string' ? value : ''} onValueChange={onChange}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {config.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      case 'date-range':
        return (
          <DateRangePicker
            id={config.key}
            value={value as DateRange | undefined}
            onChange={(dateRange) => onChange(dateRange)}
            placeholder={typeof config.placeholder === 'string' ? config.placeholder : 'Pick a date range'}
            className="space-y-2"
          />
        )

      case 'number-range':
        const placeholder = typeof config.placeholder === 'object' ? config.placeholder : { min: 'Min', max: 'Max' }
        const numberValue = value && typeof value === 'object' && 'min' in value ? value : { min: '', max: '' }
        return (
          <div className="flex items-center space-x-3">
            <Input
              type="number"
              placeholder={placeholder.min}
              min={config.validation?.min}
              max={config.validation?.max}
              value={numberValue.min}
              onChange={(e) => onChange({ ...numberValue, min: e.target.value })}
              className="flex-1 h-10"
            />
            <span className="text-gray-500 text-sm font-medium">to</span>
            <Input
              type="number"
              placeholder={placeholder.max}
              min={config.validation?.min}
              max={config.validation?.max}
              value={numberValue.max}
              onChange={(e) => onChange({ ...numberValue, max: e.target.value })}
              className="flex-1 h-10"
            />
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={config.key}>
        {config.label}
      </Label>
      {renderField()}
    </div>
  )
} 