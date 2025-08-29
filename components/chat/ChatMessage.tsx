'use client'

import React, { useState } from 'react'
import { Download, FileText, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatEpochSeconds } from '@/lib/utils/time'
import { Message } from './ChatProvider'
import { EmojiReaction } from './EmojiReaction'

interface ChatMessageProps {
  message: Message
  onReaction?: (messageId: string, emoji: string) => void
}

export default function ChatMessage({ message, onReaction }: ChatMessageProps) {
  const [showFullTime, setShowFullTime] = useState(false)
  
  const isUser = message.sender === 'user'
  const hasAttachments = message.attachments && message.attachments.length > 0

  // Format timestamp
  const formatTime = (timestamp: number) => {
    if (showFullTime) {
      return formatEpochSeconds(timestamp, 'MMM d, yyyy HH:mm')
    }
    return formatEpochSeconds(timestamp, 'HH:mm')
  }

  // Handle emoji reaction
  const handleReaction = (emoji: string) => {
    if (onReaction) {
      onReaction(message.id, emoji)
    }
  }

  // Render attachment preview
  const renderAttachment = (file: File, index: number) => {
    const isImage = file.type.startsWith('image/')
    const isPdf = file.type === 'application/pdf'

    return (
      <div key={index} className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
        <div className="flex items-center space-x-2">
          {isImage ? (
            <ImageIcon className="h-4 w-4 text-blue-500" />
          ) : isPdf ? (
            <FileText className="h-4 w-4 text-red-500" />
          ) : (
            <FileText className="h-4 w-4 text-gray-500" />
          )}
          <span className="text-sm text-gray-700 dark:text-gray-300 flex-1 truncate">{file.name}</span>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Download className="h-3 w-3" />
          </Button>
        </div>
        
        {isImage && (
          <div className="mt-2">
            <img
              src={URL.createObjectURL(file)}
              alt={file.name}
              className="max-w-full h-auto rounded border max-h-48 object-cover"
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-2 group relative`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'order-2 ml-2 bg-blue-600' : 'order-1 mr-2 bg-gray-300'
      }`}>
        <span className="text-xs font-medium text-white">
          {isUser ? 'U' : 'AI'}
        </span>
      </div>

      <div className={`flex flex-col ${isUser ? 'order-1 items-end' : 'order-2 items-start'}`}>
        <EmojiReaction onEmojiSelect={handleReaction} side="top">
          <div
            className={`
              relative px-4 py-2 rounded-2xl break-words max-w-[80vw] sm:max-w-md md:max-w-lg lg:max-w-xl
              ${isUser
                ? 'bg-blue-600 text-white rounded-br-none'
                : 'bg-gray-100 text-gray-900 rounded-bl-none'
              }
            `}
          >
            <div className="whitespace-pre-wrap break-words">
              {message.content}
            </div>

            {hasAttachments && (
              <div className="space-y-2 mt-2">
                {message.attachments?.map((file, index) => renderAttachment(file, index))}
              </div>
            )}
          </div>
        </EmojiReaction>

        <div className={`mt-1 px-2 flex items-center ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <button
            onClick={() => setShowFullTime(!showFullTime)}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            {formatTime(message.timestamp)}
          </button>
          {message.reaction && (
            <div className={`text-xs ${isUser ? 'mr-2' : 'ml-2'}`}>
              {message.reaction}
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 