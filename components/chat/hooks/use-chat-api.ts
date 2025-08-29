'use client'

import { useState } from 'react'
import { Message, generateMessageId } from '../ChatProvider'

interface ChatResponse {
  id: number
  title: string
  body: string
  userId: number
}

interface SendMessageOptions {
  content: string
  attachments?: File[]
}

export function useChatApi() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendMessage = async ({ content, attachments }: SendMessageOptions): Promise<Message> => {
    setIsLoading(true)
    setError(null)

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

      // Use JSONPlaceholder to get a random response
      const randomPostId = Math.floor(Math.random() * 100) + 1
      const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${randomPostId}`)
      
      if (!response.ok) {
        throw new Error('Failed to get AI response')
      }

      const data: ChatResponse = await response.json()

      // Generate AI response based on user message and API data
      const aiResponse = generateAIResponse(content, data, attachments)

      const aiMessage: Message = {
        id: generateMessageId('ai'),
        content: aiResponse,
        type: attachments && attachments.length > 0 ? 'image' : 'text',
        sender: 'ai',
        timestamp: Math.floor(Date.now() / 1000)
      }

      return aiMessage
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      
      // Return error message
      const errorResponse: Message = {
        id: generateMessageId('ai'),
        content: 'Sorry, I encountered an error. Please try again.',
        type: 'text',
        sender: 'ai',
        timestamp: Math.floor(Date.now() / 1000)
      }
      
      return errorResponse
    } finally {
      setIsLoading(false)
    }
  }

  return {
    sendMessage,
    isLoading,
    error
  }
}

// Generate contextual AI responses based on user message and random data
function generateAIResponse(userMessage: string, apiData: ChatResponse, attachments?: File[]): string {
  const lowerMessage = userMessage.toLowerCase()
  
  // Car rental specific responses
  if (lowerMessage.includes('booking') || lowerMessage.includes('reservation')) {
    return `I can help you with booking management. Based on your current data, I see you have active bookings. Here's what I found: "${apiData.title}". Would you like me to check specific booking details or help with modifications?`
  }
  
  if (lowerMessage.includes('vehicle') || lowerMessage.includes('car')) {
    return `Regarding your vehicles, I can assist with maintenance, availability, and performance. ${apiData.body.slice(0, 100)}... Would you like specific vehicle analytics or maintenance schedules?`
  }
  
  if (lowerMessage.includes('earnings') || lowerMessage.includes('revenue') || lowerMessage.includes('income')) {
    return `Let me help you with earnings analysis. Your revenue streams look interesting. ${apiData.title} - I can provide detailed breakdowns of your daily, weekly, and monthly earnings. What specific period would you like to analyze?`
  }
  
  if (lowerMessage.includes('maintenance') || lowerMessage.includes('service')) {
    return `For maintenance management, I can track upcoming services and costs. ${apiData.body.slice(0, 80)}... I recommend setting up automated maintenance alerts for optimal vehicle performance.`
  }
  
  if (lowerMessage.includes('guest') || lowerMessage.includes('customer') || lowerMessage.includes('review')) {
    return `Regarding guest management, customer satisfaction is key. ${apiData.title} reflects common feedback patterns. I can help you improve guest experience and handle reviews effectively.`
  }
  
  if (attachments && attachments.length > 0) {
    const fileTypes = attachments.map(f => f.type.includes('image') ? 'image' : 'document').join(', ')
    return `I can see you've uploaded ${attachments.length} file(s) (${fileTypes}). ${apiData.body.slice(0, 60)}... Let me analyze this content and provide relevant insights for your car rental business.`
  }
  
  // Generic responses with car rental context
  const responses = [
    `Great question! ${apiData.title}. As a car rental host, this relates to optimizing your business operations. ${apiData.body.slice(0, 100)}...`,
    `I understand your concern. In the car rental industry, ${apiData.body.slice(0, 120)}... This could impact your hosting success.`,
    `Let me help you with that. From my analysis: "${apiData.title}" - This is common among successful hosts. ${apiData.body.slice(0, 80)}...`,
    `That's an excellent point about car rental hosting. ${apiData.body.slice(0, 90)}... I recommend monitoring this closely for better results.`,
    `Based on industry best practices, ${apiData.title.toLowerCase()}. ${apiData.body.slice(0, 110)}... Would you like specific recommendations?`
  ]
  
  return responses[Math.floor(Math.random() * responses.length)]
}

// Simulate typing delay for realistic chat experience
export function useTypingSimulation() {
  const [isTyping, setIsTyping] = useState(false)
  
  const simulateTyping = async (duration: number = 2000) => {
    setIsTyping(true)
    await new Promise(resolve => setTimeout(resolve, duration))
    setIsTyping(false)
  }
  
  return { isTyping, simulateTyping }
} 