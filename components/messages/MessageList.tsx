import React, { useRef, useEffect } from 'react'
import { Message } from './types'
import { MessageItem } from './MessageItem'

interface MessageListProps {
  messages: Message[]
  bookingId: string
  onReactToMessage: (messageId: string, reaction: string) => Promise<void>
  isLoading?: boolean
  error?: Error | null
}

export function MessageList({ messages, bookingId, onReactToMessage, isLoading, error }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)

  // useEffect(() => {
  //   endRef.current?.scrollIntoView({ behavior: 'smooth' })
  // }, [messages])
  useEffect(() => {
  const timeout = setTimeout(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, 50)
  return () => clearTimeout(timeout)
}, [messages])

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto px-8 py-6 bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-gray-500 text-sm">Loading messages...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-1 overflow-y-auto px-8 py-6 bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">Failed to load messages</p>
          <button 
            onClick={() => window.location.reload()}
            className="text-sm text-blue-600 hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-8 py-6 bg-gray-100">
      {messages.map(msg => (
        <MessageItem 
          key={msg.id} 
          message={msg} 
          bookingId={bookingId}
          onReactToMessage={onReactToMessage}
        />
      ))}
      <div ref={endRef} />
    </div>
  )
} 