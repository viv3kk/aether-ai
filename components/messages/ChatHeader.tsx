import React from 'react'
import { Conversation } from './types'

interface ChatHeaderProps {
  conversation: Conversation | null
}

function getYear(vehicle: string) {
  const match = vehicle.match(/\d{4}/)
  return match ? match[0] : ''
}

export function ChatHeader({ conversation }: ChatHeaderProps) {
  if (!conversation) return <div className="h-16" />
  const year = getYear(conversation.vehicle)
  return (
    <div className="flex items-center gap-4 px-6 py-3 border-b bg-white min-h-[64px]">
      {/* Vehicle avatar or year circle */}
      <div className="flex flex-col items-center justify-center">
        {conversation.vehicleImage ? (
          <img
            src={conversation.vehicleImage}
            alt={conversation.vehicle}
            className="w-10 h-10 rounded-full object-cover border border-gray-200 bg-white"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-base font-bold text-gray-700 border border-gray-300">
            {year}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900 truncate text-base">{conversation.renterName}</span>
          {conversation.online && <span className="w-2 h-2 bg-green-500 rounded-full inline-block" title="Online" />}
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="truncate">{conversation.vehicle}</span>
          <span className="text-gray-400">•</span>
          <span>{conversation.tripDates}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <button className="text-gray-400 hover:text-blue-600" title="Call"><svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 16.92V19a2 2 0 0 1-2.18 2A19.72 19.72 0 0 1 3 5.18 2 2 0 0 1 5 3h2.09a2 2 0 0 1 2 1.72c.13 1.13.37 2.23.72 3.28a2 2 0 0 1-.45 2.11l-1.27 1.27a16 16 0 0 0 6.29 6.29l1.27-1.27a2 2 0 0 1 2.11-.45c1.05.35 2.15.59 3.28.72A2 2 0 0 1 22 16.92z" /></svg></button>
        <button className="text-gray-400 hover:text-blue-600" title="Email"><svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7.5" /><path d="M16 3v4a1 1 0 0 0 1 1h4" /><path d="M22 22l-5-5" /><path d="M17 17l5 5" /></svg></button>
      </div>
    </div>
  )
} 