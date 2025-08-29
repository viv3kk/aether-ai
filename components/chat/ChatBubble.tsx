'use client'

import React, { useState, useRef, useEffect } from 'react'
import { MessageSquare, Minus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Position {
  x: number
  y: number
}

interface ChatBubbleProps {
  // Configuration
  initialPosition?: Position
  isFixed?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'compact'
  
  // State
  isOpen?: boolean
  isMinimized?: boolean
  unreadCount?: number
  
  // Callbacks
  onToggle?: () => void
  onMinimize?: () => void
  onClose?: () => void
  onPositionChange?: (position: Position) => void
  
  // Styling
  className?: string
  style?: React.CSSProperties
  zIndex?: number
}

const sizeClasses = {
  sm: 'w-12 h-12',
  md: 'w-14 h-14', 
  lg: 'w-16 h-16'
}

const iconSizes = {
  sm: 'h-5 w-5',
  md: 'h-6 w-6',
  lg: 'h-7 w-7'
}

export default function ChatBubble({
  initialPosition = { x: 20, y: 20 }, // Default: 20px from bottom-right
  isFixed = true,
  size = 'md',
  variant = 'default',
  isOpen = false,
  isMinimized = false,
  unreadCount = 0,
  onToggle,
  onMinimize,
  onClose,
  onPositionChange,
  className = '',
  style = {},
  zIndex = 1000
}: ChatBubbleProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [position, setPosition] = useState(initialPosition)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<HTMLButtonElement>(null)

  // Handle drag start
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!bubbleRef.current) return
    
    const rect = bubbleRef.current.getBoundingClientRect()
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    })
    setIsDragging(true)
    
    // Prevent text selection during drag
    e.preventDefault()
  }

  // Handle drag move
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return
      
      const newPosition = {
        x: window.innerWidth - (e.clientX - dragOffset.x) - (bubbleRef.current?.offsetWidth || 0),
        y: window.innerHeight - (e.clientY - dragOffset.y) - (bubbleRef.current?.offsetHeight || 0)
      }
      
      // Constrain to viewport
      const constrainedPosition = {
        x: Math.max(0, Math.min(newPosition.x, window.innerWidth - (bubbleRef.current?.offsetWidth || 0))),
        y: Math.max(0, Math.min(newPosition.y, window.innerHeight - (bubbleRef.current?.offsetHeight || 0)))
      }
      
      setPosition(constrainedPosition)
      onPositionChange?.(constrainedPosition)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, dragOffset, onPositionChange])

  // Handle touch events for mobile drag
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!bubbleRef.current) return
    
    const touch = e.touches[0]
    const rect = bubbleRef.current.getBoundingClientRect()
    setDragOffset({
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    })
    setIsDragging(true)
  }

  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return
      
      const touch = e.touches[0]
      const newPosition = {
        x: window.innerWidth - (touch.clientX - dragOffset.x) - (bubbleRef.current?.offsetWidth || 0),
        y: window.innerHeight - (touch.clientY - dragOffset.y) - (bubbleRef.current?.offsetHeight || 0)
      }
      
      // Constrain to viewport
      const constrainedPosition = {
        x: Math.max(0, Math.min(newPosition.x, window.innerWidth - (bubbleRef.current?.offsetWidth || 0))),
        y: Math.max(0, Math.min(newPosition.y, window.innerHeight - (bubbleRef.current?.offsetHeight || 0)))
      }
      
      setPosition(constrainedPosition)
      onPositionChange?.(constrainedPosition)
      
      // Prevent scrolling while dragging
      e.preventDefault()
    }

    const handleTouchEnd = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      document.addEventListener('touchmove', handleTouchMove, { passive: false })
      document.addEventListener('touchend', handleTouchEnd)
      
      return () => {
        document.removeEventListener('touchmove', handleTouchMove)
        document.removeEventListener('touchend', handleTouchEnd)
      }
    }
  }, [isDragging, dragOffset, onPositionChange])

  // Click handler (only trigger when not dragging)
  const handleClick = () => {
    if (!isDragging) {
      onToggle?.()
    }
  }

  const bubbleStyle: React.CSSProperties = {
    ...style,
    position: isFixed ? 'fixed' : 'absolute',
    right: `${position.x}px`,
    bottom: `${position.y}px`,
    zIndex,
    cursor: isDragging ? 'grabbing' : 'grab'
  }

  if (variant === 'compact') {
    return (
      <div
        ref={bubbleRef}
        style={bubbleStyle}
        className={`select-none ${className}`}
      >
        <button
          ref={dragRef}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onClick={handleClick}
          className={`
            ${sizeClasses[size]} rounded-full shadow-lg transition-all duration-200 
            bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700
            text-white flex items-center justify-center relative group
            ${isDragging ? 'shadow-2xl scale-105' : 'hover:shadow-xl hover:scale-105'}
          `}
          aria-label="Open chat"
        >
          <MessageSquare className={iconSizes[size]} />
          
          {/* Unread count badge */}
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs font-medium"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
          
          {/* Drag indicator */}
          <div className="absolute inset-0 rounded-full border-2 border-white border-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </div>
    )
  }

  // Default variant with controls
  return (
    <div
      ref={bubbleRef}
      style={bubbleStyle}
      className={`bg-white rounded-lg shadow-lg border transition-all duration-200 select-none ${className} ${
        isDragging ? 'shadow-2xl scale-105' : 'hover:shadow-xl'
      }`}
    >
      {/* Header with drag handle and controls */}
      <div
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="flex items-center justify-between p-3 border-b bg-gray-50 rounded-t-lg cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-400 rounded-full"></div>
          <span className="text-sm font-medium text-gray-700">AI Assistant</span>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="h-5 px-2 text-xs">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          {onMinimize && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 hover:bg-gray-200"
              onClick={(e) => {
                e.stopPropagation()
                onMinimize()
              }}
              aria-label="Minimize chat"
            >
              <Minus className="h-3 w-3" />
            </Button>
          )}
          
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 hover:bg-gray-200"
              onClick={(e) => {
                e.stopPropagation()
                onClose()
              }}
              aria-label="Close chat"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Chat content area */}
      {!isMinimized && (
        <div className="p-4">
          <button
            onClick={handleClick}
            className="w-full flex items-center justify-center space-x-2 p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <MessageSquare className="h-5 w-5 text-blue-600" />
            <span className="text-blue-600 font-medium">
              {isOpen ? 'Hide Chat' : 'Start Chat'}
            </span>
          </button>
        </div>
      )}
    </div>
  )
} 