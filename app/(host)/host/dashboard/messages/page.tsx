'use client'

import { ChatPanel } from '@/components/messages/chat-panel'

export default function MessagesPage() {
  return (
    <div className="w-full bg-gray-50 flex items-center justify-center">
      <div className="w-full max-w-7xl h-[90vh]">
        <ChatPanel />
      </div>
    </div>
  )
} 