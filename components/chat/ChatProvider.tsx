'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

export interface Message {
  id: string
  content: string
  type: 'text' | 'image' | 'pdf'
  sender: 'user' | 'ai'
  timestamp: number // epoch seconds
  reaction?: string
  attachments?: File[]
}

export interface ChatState {
  isOpen: boolean
  isMinimized: boolean
  isExpanded: boolean
  messages: Message[]
  isTyping: boolean
  unreadCount: number
  onlineStatus: 'online' | 'offline' | 'away'
}

export interface ChatActions {
  toggleChat: () => void
  minimizeChat: () => void
  closeChat: () => void
  toggleExpand: () => void
  sendMessage: (content: string, attachments?: File[]) => Promise<void>
  addMessage: (message: Message) => void
  updateMessages: (messages: Message[]) => void
  markAsRead: () => void
  setTyping: (isTyping: boolean) => void
  setOnlineStatus: (status: 'online' | 'offline' | 'away') => void
}

interface ChatContextValue {
  state: ChatState
  actions: ChatActions
}

const ChatContext = createContext<ChatContextValue | null>(null)

const initialState: ChatState = {
  isOpen: false,
  isMinimized: false,
  isExpanded: false,
  messages: [],
  isTyping: false,
  unreadCount: 0,
  onlineStatus: 'online'
}

interface ChatProviderProps {
  children: ReactNode
  onSendMessage?: (content: string, attachments?: File[]) => Promise<void>
}

export function ChatProvider({ children, onSendMessage }: ChatProviderProps) {
  const [state, setState] = useState<ChatState>(initialState)

  const actions: ChatActions = {
    toggleChat: () => {
      setState(prev => {
        // If minimized, restore the chat
        if (prev.isMinimized) {
          return {
            ...prev,
            isMinimized: false,
            isOpen: true,
            unreadCount: 0
          }
        }
        
        // If closed, open it
        if (!prev.isOpen) {
          return {
            ...prev,
            isOpen: true,
            unreadCount: 0
          }
        }
        
        // If open, close it
        return {
          ...prev,
          isOpen: false,
          isMinimized: false,
          isExpanded: false
        }
      })
    },

    minimizeChat: () => {
      setState(prev => ({
        ...prev,
        isMinimized: true,
        isOpen: true, // Keep isOpen true when minimized
        isExpanded: false // Reset expanded state when minimizing
      }))
    },

    closeChat: () => {
      setState(prev => ({
        ...prev,
        isOpen: false,
        isMinimized: false,
        isExpanded: false
      }))
    },

    toggleExpand: () => {
      setState(prev => ({
        ...prev,
        isExpanded: !prev.isExpanded,
        isMinimized: false // Unminimize when expanding
      }))
    },

    sendMessage: async (content: string, attachments?: File[]) => {
      const userMessage: Message = {
        id: generateMessageId('user'),
        content,
        type: attachments && attachments.length > 0 ? 'image' : 'text',
        sender: 'user',
        timestamp: Math.floor(Date.now() / 1000), // epoch seconds
        attachments
      }

      // Add user message immediately
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, userMessage]
      }))

      // Show typing indicator
      setState(prev => ({ ...prev, isTyping: true }))

      try {
        // Call the provided send message handler
        if (onSendMessage) {
          await onSendMessage(content, attachments)
        }
        
        // Stop typing indicator
        setState(prev => ({ ...prev, isTyping: false }))
      } catch (error) {
        console.error('Failed to send message:', error)
        
        // Add error message
        const errorMessage: Message = {
          id: generateMessageId('ai'),
          content: 'Sorry, I encountered an error. Please try again.',
          type: 'text',
          sender: 'ai',
          timestamp: Math.floor(Date.now() / 1000)
        }
        
        setState(prev => ({
          ...prev,
          messages: [...prev.messages, errorMessage],
          isTyping: false
        }))
      }
    },

    addMessage: (message: Message) => {
      setState(prev => {
        const newState = {
          ...prev,
          messages: [...prev.messages, message],
          isTyping: false
        }
        
        // Increment unread count if chat is minimized or closed and message is from AI
        if ((prev.isMinimized || !prev.isOpen) && message.sender === 'ai') {
          newState.unreadCount = prev.unreadCount + 1
        }
        
        return newState
      })
    },

    updateMessages: (messages: Message[]) => {
      setState(prev => ({
        ...prev,
        messages
      }))
    },

    markAsRead: () => {
      setState(prev => ({ ...prev, unreadCount: 0 }))
    },

    setTyping: (isTyping: boolean) => {
      setState(prev => ({ ...prev, isTyping }))
    },

    setOnlineStatus: (status: 'online' | 'offline' | 'away') => {
      setState(prev => ({ ...prev, onlineStatus: status }))
    }
  }

  const contextValue: ChatContextValue = {
    state,
    actions
  }

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}

// Utility function to generate unique message IDs
export function generateMessageId(sender: 'user' | 'ai'): string {
  return `${sender}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
} 