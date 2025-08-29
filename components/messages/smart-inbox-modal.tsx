import React from 'react'
import { ChatPanel } from './chat-panel'
import { X } from 'lucide-react'

interface SmartInboxModalProps {
  open: boolean
  onClose: () => void
  defaultConversationId?: string
}

export function SmartInboxModal({ open, onClose, defaultConversationId }: SmartInboxModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-7xl h-[90vh] mx-4 bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-white">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
            <p className="text-sm text-gray-500">Manage your conversations with renters</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Chat Panel */}
        <div className="h-full">
          <ChatPanel 
            defaultConversationId={defaultConversationId}
            hideFilters={false}
            isModal={true}
          />
        </div>
      </div>
    </div>
  )
} 