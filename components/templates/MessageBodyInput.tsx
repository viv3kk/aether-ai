'use client'

import { useState, useRef, useEffect } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Lightbulb, Variable } from 'lucide-react'

interface MessageBodyInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

// Template variables based on the provided list
const TEMPLATE_VARIABLES = [
  { key: 'host_name', label: 'Host Name', description: 'Name of the vehicle owner/host', category: 'Host' },
  { key: 'host_phone', label: 'Host Phone', description: 'Phone number of the host', category: 'Host' },
  { key: 'host_email', label: 'Host Email', description: 'Email address of the host', category: 'Host' },
  { key: 'business_name', label: 'Business Name', description: 'Name of the business', category: 'Host' },
  { key: 'booking_id', label: 'Booking ID', description: 'Unique booking reference number', category: 'Trip' },
  { key: 'total_cost', label: 'Total Cost', description: 'Total trip cost', category: 'Financial' },
  { key: 'renter_name', label: 'Renter Name', description: 'Full name of the person renting', category: 'Renter' },
  { key: 'renter_phone', label: 'Renter Phone', description: 'Phone number of the renter', category: 'Renter' },
  { key: 'renter_email', label: 'Renter Email', description: 'Email address of the renter', category: 'Renter' },
  { key: 'vehicle_name', label: 'Vehicle Name', description: 'Name/model of the vehicle', category: 'Vehicle' },
  { key: 'start_date', label: 'Start Date', description: 'When the trip begins', category: 'Trip' },
  { key: 'end_date', label: 'End Date', description: 'When the trip ends', category: 'Trip' },
  { key: 'days', label: 'Days', description: 'Number of days for the trip', category: 'Trip' },
  { key: 'pickup_location', label: 'Pickup Location', description: 'Where to pick up the vehicle', category: 'Location' },
  { key: 'pickup_address', label: 'Pickup Address', description: 'Full pickup address', category: 'Location' },
  { key: 'dropoff_location', label: 'Dropoff Location', description: 'Where to return the vehicle', category: 'Location' },
  { key: 'dropoff_address', label: 'Dropoff Address', description: 'Full dropoff address', category: 'Location' },
]

export function MessageBodyInput({ 
  value, 
  onChange, 
  placeholder = "Enter your message content...",
  className = ""
}: MessageBodyInputProps) {
  const [showVariableSuggestions, setShowVariableSuggestions] = useState(false)
  const [variableSuggestions, setVariableSuggestions] = useState<typeof TEMPLATE_VARIABLES>([])
  const [cursorPosition, setCursorPosition] = useState(0)
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const scrollSelectedIntoView = (index: number) => {
    if (!dropdownRef.current) return
    
    const dropdown = dropdownRef.current
    const selectedElement = dropdown.querySelector(`[data-index="${index}"]`) as HTMLElement
    
    if (selectedElement) {
      selectedElement.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showVariableSuggestions || variableSuggestions.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        const nextIndex = selectedIndex < variableSuggestions.length - 1 ? selectedIndex + 1 : 0
        setSelectedIndex(nextIndex)
        scrollSelectedIntoView(nextIndex)
        break
      
      case 'ArrowUp':
        e.preventDefault()
        const prevIndex = selectedIndex > 0 ? selectedIndex - 1 : variableSuggestions.length - 1
        setSelectedIndex(prevIndex)
        scrollSelectedIntoView(prevIndex)
        break
      
      case 'Enter':
        e.preventDefault()
        if (variableSuggestions[selectedIndex]) {
          insertVariableFromSuggestion(variableSuggestions[selectedIndex].key)
        }
        break
      
      case 'Escape':
        e.preventDefault()
        setShowVariableSuggestions(false)
        setSelectedIndex(0)
        break
      
      case 'Tab':
        e.preventDefault()
        if (variableSuggestions[selectedIndex]) {
          insertVariableFromSuggestion(variableSuggestions[selectedIndex].key)
        }
        break
    }
  }

  const calculateDropdownPosition = (atIndex: number) => {
    const textarea = textareaRef.current
    if (!textarea) return

    // Get the textarea's computed styles
    const computedStyle = window.getComputedStyle(textarea)
    const lineHeight = parseInt(computedStyle.lineHeight) || 20
    const paddingTop = parseInt(computedStyle.paddingTop) || 0
    const paddingLeft = parseInt(computedStyle.paddingLeft) || 0
    
    // Count lines before the @ symbol
    const textBeforeAt = value.substring(0, atIndex)
    const lines = textBeforeAt.split('\n')
    const lineNumber = lines.length - 1
    
    // Calculate position
    const top = paddingTop + (lineNumber * lineHeight) + lineHeight
    const left = paddingLeft + 10 // Small offset from left edge
    
    setDropdownPosition({ top, left })
  }

  const handleBodyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textValue = e.target.value
    const cursorPos = e.target.selectionStart
    
    console.log('Text value:', textValue) // Debug log
    console.log('Cursor position:', cursorPos) // Debug log
    
    onChange(textValue)
    setCursorPosition(cursorPos)

    // Check for @ symbol for variable suggestions
    const textBeforeCursor = textValue.substring(0, cursorPos)
    const lastAtIndex = textBeforeCursor.lastIndexOf('@')
    
    console.log('Text before cursor:', textBeforeCursor) // Debug log
    console.log('Last @ index:', lastAtIndex) // Debug log
    
    if (lastAtIndex !== -1) {
      const searchTerm = textBeforeCursor.substring(lastAtIndex + 1)
      console.log('Search term:', searchTerm) // Debug log
      
      if (searchTerm.length >= 0 && !searchTerm.includes(' ')) {
        const filtered = TEMPLATE_VARIABLES.filter(v => 
          v.key.toLowerCase().includes(searchTerm.toLowerCase()) || 
          v.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
        console.log('Filtered variables:', filtered) // Debug log
        setVariableSuggestions(filtered)
        setSelectedIndex(0) // Reset selection to first item
        setShowVariableSuggestions(true)
        
        // Calculate dropdown position
        calculateDropdownPosition(lastAtIndex)
      } else {
        setShowVariableSuggestions(false)
      }
    } else {
      setShowVariableSuggestions(false)
    }
  }

  const insertVariableFromSuggestion = (variableKey: string) => {
    console.log('Inserting variable:', variableKey) // Debug log
    const textarea = textareaRef.current
    if (!textarea) {
      console.log('Textarea ref not found') // Debug log
      return
    }

    const textBeforeCursor = value.substring(0, cursorPosition)
    const lastAtIndex = textBeforeCursor.lastIndexOf('@')
    
    console.log('Text before cursor:', textBeforeCursor) // Debug log
    console.log('Last @ index:', lastAtIndex) // Debug log
    
    if (lastAtIndex !== -1) {
      const beforeAt = value.substring(0, lastAtIndex)
      const afterCursor = value.substring(cursorPosition)
      const newText = beforeAt + `{{${variableKey}}}` + afterCursor
      
      console.log('New text:', newText) // Debug log
      
      onChange(newText)
      setShowVariableSuggestions(false)
      
      // Set cursor position after insertion with a small delay
      setTimeout(() => {
        const newPosition = lastAtIndex + `{{${variableKey}}}`.length
        if (textarea) {
          textarea.selectionStart = textarea.selectionEnd = newPosition
          textarea.focus()
        }
      }, 10)
    } else {
      console.log('No @ found before cursor') // Debug log
      // Fallback: just append the variable at the end
      const newText = value + `{{${variableKey}}}`
      onChange(newText)
      setShowVariableSuggestions(false)
    }
  }

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      
      // Don't close if clicking on the textarea itself
      if (textareaRef.current && textareaRef.current.contains(target)) {
        return
      }
      
      // Don't close if clicking on suggestion elements
      if (target.closest('.variable-suggestion')) {
        return
      }
      
      // Close suggestions for all other clicks
      setShowVariableSuggestions(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor="messageBody" className="text-sm font-medium">
        Message Body *
      </Label>
      
      <div className="relative">
        <Textarea
          ref={textareaRef}
          id="messageBody"
          value={value}
          onChange={handleBodyChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-h-[200px] resize-none"
        />
        
        {/* Variable Suggestions Dropdown */}
        {showVariableSuggestions && variableSuggestions.length > 0 && (
          <div 
            ref={dropdownRef}
            className="variable-suggestion absolute z-20 w-80 bg-white border border-gray-300 rounded-lg shadow-xl max-h-48 overflow-y-auto"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`
            }}
          >
            <div className="p-3">
              <div className="text-xs font-medium text-gray-500 px-2 py-1 mb-2">
                <Variable className="w-3 h-3 inline mr-1" />
                Available Variables
              </div>
              {variableSuggestions.map((variable, index) => (
                <button
                  key={variable.key}
                  data-index={index}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    console.log('Button mousedown for:', variable.key) // Debug log
                    insertVariableFromSuggestion(variable.key)
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`variable-suggestion block w-full text-left px-3 py-2 text-sm rounded-md transition-colors duration-150 ${
                    index === selectedIndex 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                      : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                  }`}
                >
                  <span className="font-mono text-blue-600">{variable.key}</span>
                  <div className="text-gray-500 mt-1">{variable.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center text-sm text-gray-500">
        <Lightbulb className="h-4 w-4 mr-1" />
        Type @ to quickly insert variables. Use ↑↓ to navigate, Enter to select, Esc to close.
      </div>
    </div>
  )
}