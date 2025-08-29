import React, { useState } from 'react'
import { Conversation } from './types'
import { ConversationItem } from './ConversationItem'
import { Pill } from '@/components/ui/Pill'
import { DollarSign, FileText, Flag, Circle, X, Loader2 } from 'lucide-react'
import useInfiniteScroll from 'react-infinite-scroll-hook'

interface ConversationListProps {
  conversations: Conversation[]
  selectedId: string | null
  onSelect: (id: string, position: number) => void
  hideFilters?: boolean
  onSearch?: (search: string) => void
  hasNextPage?: boolean
  isFetchingNextPage?: boolean
  fetchNextPage?: () => void
  searchValue?: string
  isSearching?: boolean
  isInitialLoading?: boolean
}

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' }
]
const TOGGLES = [
  { id: 'unpaid', label: 'Unpaid', icon: DollarSign },
  { id: 'missing', label: 'Missing Docs', icon: FileText },
  { id: 'flagged', label: 'Flagged', icon: Flag },
  { id: 'unread', label: 'Unread', icon: Circle }
]

export function ConversationList({ 
  conversations, 
  selectedId, 
  onSelect, 
  hideFilters, 
  onSearch, 
  hasNextPage, 
  isFetchingNextPage, 
  fetchNextPage,
  searchValue = '',
  isSearching = false,
  isInitialLoading = false
}: ConversationListProps) {
  const [activeTab, setActiveTab] = useState('all')
  const [activeToggles, setActiveToggles] = useState<string[]>([])
  const [search, setSearch] = useState(searchValue)

  // Sync local search state with parent search value
  React.useEffect(() => {
    setSearch(searchValue)
  }, [searchValue])

  // Filter conversations by tab (mock logic)
  const filtered = conversations.filter(c =>
    activeTab === 'all' ? true : c.status === activeTab
  )

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(search.trim())
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearch(value)
    
    // If search is cleared, immediately trigger search to reset results
    if (value === '' && onSearch) {
      onSearch('')
    }
  }

  const handleResetSearch = () => {
    setSearch('')
    if (onSearch) {
      onSearch('')
    }
  }

  // Infinite scroll setup
  const [sentryRef] = useInfiniteScroll({
    loading: isFetchingNextPage || false,
    hasNextPage: hasNextPage || false,
    onLoadMore: fetchNextPage || (() => {}),
    rootMargin: '0px 0px 300px 0px',
  })

  return (
    <div className="w-80 bg-white border-r h-full flex flex-col">
      {/* Search */}
      <div className="p-3 border-b">
        <div className="relative">
          <input
            className={`w-full px-3 py-2 pr-20 rounded text-sm border transition-colors focus:outline-none ${
              isSearching 
                ? 'bg-blue-50 border-blue-200 text-blue-900' 
                : 'bg-gray-100 border-gray-200'
            }`}
            placeholder="Type search and press Enter"
            value={search}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            disabled={isSearching}
          />
          {isSearching && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 rounded-full text-blue-700">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Searching...</span>
            </div>
          )}
          {search.trim() && !isSearching && (
            <button
              onClick={handleResetSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded-full text-gray-700 transition-colors"
            >
              <X className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>
      {/* Tabs */}
      {!hideFilters && (
        <div className="flex gap-2 px-3 py-2 border-b">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`text-xs px-2 py-1 rounded font-medium transition-colors ${activeTab === tab.id ? 'bg-purple-50 text-purple-700' : 'text-gray-500 hover:bg-gray-100'}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
      {/* Toggles as chips */}
      {!hideFilters && (
        <div className="flex gap-2 px-3 py-2 border-b overflow-x-hidden">
          {TOGGLES.map(t => {
            const Icon = t.icon
            const selected = activeToggles.includes(t.id)
            return (
              <Pill
                key={t.id}
                selected={selected}
                icon={Icon}
                onClick={() =>
                  setActiveToggles(toggles =>
                    toggles.includes(t.id)
                      ? toggles.filter(x => x !== t.id)
                      : [...toggles, t.id]
                  )
                }
              >
                <span className="whitespace-nowrap">{t.label}</span>
              </Pill>
            )
          })}
        </div>
      )}
      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isInitialLoading ? (
          // Skeleton loader for initial load
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <div className="bg-gray-50 p-6 rounded-full mb-4 inline-block">
              <Circle className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-700 font-medium mb-1">No conversations found</p>
            <p className="text-gray-500 text-sm">
              {search.trim() ? 'Try adjusting your search terms' : 'You don\'t have any conversations yet'}
            </p>
          </div>
        ) : (
          <>
            {filtered.map((conv, idx) => (
              <ConversationItem
                key={conv.id}
                position={idx}
                conversation={conv}
                selected={conv.id === selectedId}
                onClick={() => onSelect(conv.id, idx)}
              />
            ))}
            {/* Infinite scroll sentry */}
            {(hasNextPage || isFetchingNextPage) && (
              <div ref={sentryRef} className="flex justify-center py-6">
                {isFetchingNextPage && (
                  <div className="flex items-center gap-2 text-gray-500 bg-gray-50 px-4 py-2 rounded-full">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    <span className="text-sm font-medium">Loading more conversations...</span>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
} 