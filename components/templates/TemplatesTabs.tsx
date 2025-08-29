'use client'

import { useTemplatesContext } from './TemplatesContext'

interface TemplatesTabsProps {
  templatesCount: number
}

export function TemplatesTabs({ templatesCount }: TemplatesTabsProps) {
  const { state, dispatch } = useTemplatesContext()

  const handleTabChange = (tab: 'templates' | 'schedule') => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab })
  }

  return (
    <div className="border-b border-gray-200">
      <div className="flex space-x-8">
        <button
          onClick={() => handleTabChange('templates')}
          className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
            state.activeTab === 'templates'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          Templates
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            {templatesCount}
          </span>
        </button>
        <button
          onClick={() => handleTabChange('schedule')}
          className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
            state.activeTab === 'schedule'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          Schedule View
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            6
          </span>
        </button>
      </div>
    </div>
  )
} 