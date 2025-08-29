import React from 'react'
import { Conversation } from './types'
import { getVehicleImageUrl } from '@/lib/utils/image'
import { Car } from 'lucide-react'

interface ConversationItemProps {
  conversation: Conversation
  selected: boolean
  onClick: (position: number) => void
  position: number
}

export function ConversationItem({ conversation, selected, onClick, position  }: ConversationItemProps) {
  const vehicleImageUrl = getVehicleImageUrl(conversation.images);
  const handleItemClick = () => {
    onClick(position)
  }
  return (
    <div
      className={`relative flex items-start gap-3 p-3 rounded-xl cursor-pointer border transition-all min-h-[80px] ${
        selected ? 'bg-blue-50 border-blue-400 shadow-md' : 'hover:bg-gray-50 border-transparent'
      }`}
      onClick={handleItemClick}
    >
      {/* Vehicle avatar or year circle or car icon */}
      <div className="flex flex-col items-center justify-center">
        {vehicleImageUrl ? (
          <img
            src={vehicleImageUrl}
            alt={conversation.vehicle}
            className="w-12 h-12 rounded-full object-cover border border-gray-200 bg-white"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center border border-gray-300">
            <Car className="w-7 h-7 text-gray-500" />
          </div>
        )}
      </div>
      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-gray-900 truncate">{conversation.renterName}</span>
        </div>
        <div className="text-xs text-gray-500 truncate">{conversation.vehicle}</div>
        <div className="text-xs text-gray-400 mb-1">{conversation.tripDates}</div>
        <div className="flex flex-wrap items-center gap-1 mt-1">
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-medium">{conversation.id}</span>
          {conversation.tags.map(tag => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-medium">{tag}</span>
          ))}
        </div>
      </div>
      {/* Unread badge */}
      {conversation.unreadCount > 0 && (
        <span className="absolute top-2 right-3 bg-red-500 text-white text-xs rounded-full px-2 py-0.5 font-bold shadow">{conversation.unreadCount}</span>
      )}
    </div>
  )
} 