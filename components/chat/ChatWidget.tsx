'use client'

import React from 'react'
import { ChatProvider, useChat } from './ChatProvider'
import ChatBubble from './ChatBubble'
import ChatModal from './ChatModal'
import { useChatApi } from './hooks/use-chat-api'

interface Position {
  x: number
  y: number
}

interface ChatWidgetProps {
  // Configuration
  initialPosition?: Position
  isFixed?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'compact'
  
  // API Integration
  onSendMessage?: (content: string, attachments?: File[]) => Promise<void>
  
  // Position change callback
  onPositionChange?: (position: Position) => void
  
  // Styling
  className?: string
  style?: React.CSSProperties
}

// Internal chat components that use the context
function ChatComponents({
  initialPosition,
  isFixed,
  size,
  variant,
  onPositionChange,
  className,
  style
}: Omit<ChatWidgetProps, 'onSendMessage'>) {
  const { state, actions } = useChat()

  return (
    <>
      {state.isOpen && !state.isMinimized && (
        <div
          onClick={actions.closeChat}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm animate-in fade-in-0 duration-300"
        />
      )}
      <ChatBubble
        initialPosition={initialPosition}
        isFixed={isFixed}
        size={size}
        variant={variant}
        isOpen={state.isOpen}
        isMinimized={state.isMinimized}
        unreadCount={state.unreadCount}
        onToggle={actions.toggleChat}
        onMinimize={actions.minimizeChat}
        onClose={actions.closeChat}
        onPositionChange={onPositionChange}
        className={className}
        style={style}
        zIndex={state.isOpen && !state.isMinimized ? 35 : 1000}
      />
      
      <ChatModal
        isOpen={state.isOpen && !state.isMinimized}
        onClose={actions.closeChat}
        onMinimize={actions.minimizeChat}
      />
    </>
  )
}

// Main chat widget component with provider
export default function ChatWidget({
  initialPosition = { x: 20, y: 20 },
  isFixed = true,
  size = 'md',
  variant = 'compact',
  onSendMessage,
  onPositionChange,
  className,
  style
}: ChatWidgetProps) {
  const { sendMessage: apiSendMessage } = useChatApi()

  // Create a handler that integrates with dummy API if no custom handler provided
  const handleSendMessage = async (content: string, attachments?: File[]) => {
    if (onSendMessage) {
      // Use custom handler
      await onSendMessage(content, attachments)
    } else {
      // Use dummy API - this will be handled outside the provider context
      // The provider will handle adding the user message and typing indicator
      // We need to add the AI response separately
    }
  }

  return (
    <ChatProvider onSendMessage={handleSendMessage}>
      <DummyAPIHandler 
        useDummyAPI={!onSendMessage}
        apiSendMessage={apiSendMessage}
      />
      <ChatComponents
        initialPosition={initialPosition}
        isFixed={isFixed}
        size={size}
        variant={variant}
        onPositionChange={onPositionChange}
        className={className}
        style={style}
      />
    </ChatProvider>
  )
}

// Component to handle dummy API integration
function DummyAPIHandler({ 
  useDummyAPI, 
  apiSendMessage 
}: { 
  useDummyAPI: boolean
  apiSendMessage: (options: { content: string; attachments?: File[] }) => Promise<{ id: string; content: string; type: 'text' | 'image' | 'pdf'; sender: 'user' | 'ai'; timestamp: number }>
}) {
  const { state, actions } = useChat()
  const [lastMessageCount, setLastMessageCount] = React.useState(0)

  React.useEffect(() => {
    if (!useDummyAPI) return

    // Check if a new user message was added
    if (state.messages.length > lastMessageCount) {
      const lastMessage = state.messages[state.messages.length - 1]
      
      if (lastMessage.sender === 'user') {
        // Get AI response for the user message
        const getAIResponse = async () => {
          try {
            const aiResponse = await apiSendMessage({
              content: lastMessage.content,
              attachments: lastMessage.attachments
            })
            
            // Add AI response to chat
            actions.addMessage(aiResponse)
          } catch (error) {
            console.error('Failed to get AI response:', error)
            
            // Add error message
            actions.addMessage({
              id: `error-${Date.now()}`,
              content: 'Sorry, I encountered an error. Please try again.',
              type: 'text',
              sender: 'ai',
              timestamp: Math.floor(Date.now() / 1000)
            })
          }
        }

        getAIResponse()
      }
    }

    setLastMessageCount(state.messages.length)
  }, [state.messages, lastMessageCount, useDummyAPI, apiSendMessage, actions])

  return null // This component doesn't render anything
}

// Export types for convenience
export type { Position, ChatWidgetProps } 