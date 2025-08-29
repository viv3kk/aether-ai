'use client'

import React, { useState, useRef, useEffect } from 'react'
import { X, Minus, ArrowDown, Upload, Smile, Send, Loader2, Expand, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  useChat,
} from './client'
import ChatMessage from './ChatMessage'
import FileUpload from './FileUpload'
import { formatEpochSeconds } from '@/lib/utils/time'

interface ChatModalProps {
  isOpen: boolean
  onClose: () => void
  onMinimize: () => void
  className?: string
}

export default function ChatModal({ isOpen, onClose, onMinimize, className }: ChatModalProps) {
  const { state, actions } = useChat()
  const [message, setMessage] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [attachments, setAttachments] = useState<File[]>([])
  
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current && !showScrollButton) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [state.messages, showScrollButton])

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.emoji-picker-container') && !target.closest('.emoji-trigger')) {
        setShowEmojiPicker(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Check if user has scrolled up to show scroll-to-bottom button
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100
    setShowScrollButton(!isNearBottom && state.messages.length > 3)
  }

  // Scroll to bottom function
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    setShowScrollButton(false)
  }

  // Send message function
  const handleSendMessage = async () => {
    if (!message.trim() && attachments.length === 0) return

    try {
      await actions.sendMessage(message.trim(), attachments)
      setMessage('')
      setAttachments([])
      setShowEmojiPicker(false)
      
      // Focus back to textarea
      textareaRef.current?.focus()
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  // Handle Enter key (send) and Shift+Enter (new line)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Handle emoji selection
  // const handleEmojiSelect = (emoji: string) => {
  //   setMessage(prev => prev + emoji)
  //   setShowEmojiPicker(false)
  //   textareaRef.current?.focus()
  // }

  // Handle message reaction
  const handleMessageReaction = (messageId: string, emoji: string) => {
    const updatedMessages = state.messages.map(msg => 
      msg.id === messageId 
        ? { ...msg, reaction: emoji }
        : msg
    )
    
    actions.updateMessages(updatedMessages)
  }

  // Handle file upload
  const handleFileUpload = (files: File[]) => {
    setAttachments(prev => [...prev, ...files])
  }

  // Remove attachment
  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  // Group messages by date for separators
  const groupMessagesByDate = () => {
    const groups: { date: string; messages: typeof state.messages }[] = []
    let currentDate = ''
    let currentGroup: typeof state.messages = []

    state.messages.forEach(message => {
      const messageDate = formatEpochSeconds(message.timestamp, 'yyyy-MM-dd')
      
      if (messageDate !== currentDate) {
        if (currentGroup.length > 0) {
          groups.push({ date: currentDate, messages: currentGroup })
        }
        currentDate = messageDate
        currentGroup = [message]
      } else {
        currentGroup.push(message)
      }
    })

    if (currentGroup.length > 0) {
      groups.push({ date: currentDate, messages: currentGroup })
    }

    return groups
  }

  // Format date for separators
  const formatDateSeparator = (dateString: string) => {
    const today = formatEpochSeconds(Math.floor(Date.now() / 1000), 'yyyy-MM-dd')
    const yesterday = formatEpochSeconds(Math.floor(Date.now() / 1000) - 86400, 'yyyy-MM-dd')
    
    if (dateString === today) return 'Today'
    if (dateString === yesterday) return 'Yesterday'
    
    return formatEpochSeconds(Math.floor(new Date(dateString).getTime() / 1000), 'MMM d, yyyy')
  }

  if (!isOpen) return null

  const messageGroups = groupMessagesByDate()

  return (
    <div 
      className={`
        fixed right-20 bottom-20 bg-white rounded-lg shadow-2xl border flex flex-col z-40
        transition-all duration-300 ease-in-out
        ${state.isExpanded ? 'w-1/2 h-[80vh]' : 'w-96 h-[600px]'}
        ${className}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-lg">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-semibold">AI</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">AI Assistant</h3>
            <div className="flex items-center space-x-1">
              <div className={`w-2 h-2 rounded-full ${state.onlineStatus === 'online' ? 'bg-green-400' : 'bg-gray-400'}`}></div>
              <span className="text-xs text-gray-500 capitalize">{state.onlineStatus}</span>
            </div>
          </div>
          {state.unreadCount > 0 && (
            <Badge variant="destructive" className="h-5 px-2 text-xs">
              {state.unreadCount}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-gray-200"
            onClick={actions.toggleExpand}
            aria-label={state.isExpanded ? "Minimize window" : "Expand window"}
          >
            {state.isExpanded ? <Minimize2 className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-gray-200"
            onClick={onMinimize}
            aria-label="Minimize chat"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-gray-200"
            onClick={onClose}
            aria-label="Close chat"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 relative overflow-hidden">
        <ScrollArea 
          className="h-full px-4 py-2 overflow-y-auto" 
          ref={scrollAreaRef}
          onScrollCapture={handleScroll}
        >
          {messageGroups.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Smile className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-sm font-medium">Start a conversation</p>
                <p className="text-xs text-gray-400 mt-1">Ask me anything about your car rental business!</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 min-w-0">
              {messageGroups.map((group, groupIndex) => (
                <div key={groupIndex}>
                  <div className="flex justify-center my-4">
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {formatDateSeparator(group.date)}
                    </span>
                  </div>
                  {group.messages.map((msg, index) => (
                    <ChatMessage
                      key={`${msg.id}-${index}`}
                      message={msg}
                      onReaction={handleMessageReaction}
                    />
                  ))}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Scroll to bottom button */}
        {showScrollButton && (
          <Button
            variant="outline"
            size="sm"
            className="absolute bottom-2 right-2 rounded-full shadow-lg bg-white"
            onClick={scrollToBottom}
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
        )}

        {/* Typing indicator */}
        {state.isTyping && (
          <div className="absolute bottom-2 left-6 flex items-center space-x-2 text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-xs">Typing...</span>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t relative">
        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center bg-gray-100 rounded px-2 py-1">
                <span className="text-xs truncate max-w-[150px]">{file.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 ml-1"
                  onClick={() => removeAttachment(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-end space-x-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="min-h-[20px] max-h-[120px] resize-none pr-20"
              rows={1}
            />
            
            <div className="absolute right-2 bottom-1.5 flex items-center space-x-1">
              <div className="relative emoji-picker-container">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 emoji-trigger"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                >
                  <Smile className="h-5 w-5 text-gray-500" />
                </Button>
                {showEmojiPicker && (
                  <div className="absolute bottom-full right-0 mb-2">
                    {/* EmojiPicker component removed */}
                  </div>
                )}
              </div>
              
              <FileUpload onFileUpload={handleFileUpload}>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Upload className="h-5 w-5 text-gray-500" />
                </Button>
              </FileUpload>
            </div>
          </div>

          <Button 
            onClick={handleSendMessage}
            disabled={!message.trim() && attachments.length === 0}
            className="h-10 px-4"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  )
} 