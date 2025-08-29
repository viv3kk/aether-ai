'use client'

import { createContext, useContext, useReducer, ReactNode } from 'react'
import type { MessageTemplateDTO, ScheduleMessageDTO } from '@/lib/services/api/models/templates.models'

// State interface
interface TemplatesState {
  activeTab: 'templates' | 'schedule'
  searchQuery: string
  selectedCategory: string
  selectedTiming: string
  // Scheduled message filters
  scheduledSearchQuery: string
  selectedTimeFilter: string
  selectedStatusFilter: string
  createModalOpen: boolean
  editModalOpen: boolean
  editingTemplate: MessageTemplateDTO | null
  deleteModalOpen: boolean
  deletingTemplate: MessageTemplateDTO | null
  copyModalOpen: boolean
  copyingTemplate: MessageTemplateDTO | null
  rescheduleModalOpen: boolean
  reschedulingMessage: ScheduleMessageDTO | null
}

// Action types
type TemplatesAction =
  | { type: 'SET_ACTIVE_TAB'; payload: 'templates' | 'schedule' }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_SELECTED_CATEGORY'; payload: string }
  | { type: 'SET_SELECTED_TIMING'; payload: string }
  | { type: 'SET_SCHEDULED_SEARCH_QUERY'; payload: string }
  | { type: 'SET_SELECTED_TIME_FILTER'; payload: string }
  | { type: 'SET_SELECTED_STATUS_FILTER'; payload: string }
  | { type: 'OPEN_CREATE_MODAL' }
  | { type: 'CLOSE_CREATE_MODAL' }
  | { type: 'OPEN_EDIT_MODAL'; payload: MessageTemplateDTO }
  | { type: 'CLOSE_EDIT_MODAL' }
  | { type: 'OPEN_DELETE_MODAL'; payload: MessageTemplateDTO }
  | { type: 'CLOSE_DELETE_MODAL' }
  | { type: 'OPEN_COPY_MODAL'; payload: MessageTemplateDTO }
  | { type: 'CLOSE_COPY_MODAL' }
  | { type: 'OPEN_RESCHEDULE_MODAL'; payload: ScheduleMessageDTO }
  | { type: 'CLOSE_RESCHEDULE_MODAL' }
  | { type: 'SET_CREATE_MODAL_OPEN'; payload: boolean }
  | { type: 'SET_EDIT_MODAL_OPEN'; payload: boolean }

// Initial state
const initialState: TemplatesState = {
  activeTab: 'templates',
  searchQuery: '',
  selectedCategory: 'all',
  selectedTiming: 'all',
  scheduledSearchQuery: '',
  selectedTimeFilter: 'all',
  selectedStatusFilter: 'all',
  createModalOpen: false,
  editModalOpen: false,
  editingTemplate: null,
  deleteModalOpen: false,
  deletingTemplate: null,
  copyModalOpen: false,
  copyingTemplate: null,
  rescheduleModalOpen: false,
  reschedulingMessage: null,
}

// Reducer function
function templatesReducer(state: TemplatesState, action: TemplatesAction): TemplatesState {
  switch (action.type) {
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload }
    
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload }
    
    case 'SET_SELECTED_CATEGORY':
      return { ...state, selectedCategory: action.payload }
    
    case 'SET_SELECTED_TIMING':
      return { ...state, selectedTiming: action.payload }
    
    case 'SET_SCHEDULED_SEARCH_QUERY':
      return { ...state, scheduledSearchQuery: action.payload }
    
    case 'SET_SELECTED_TIME_FILTER':
      return { ...state, selectedTimeFilter: action.payload }
    
    case 'SET_SELECTED_STATUS_FILTER':
      return { ...state, selectedStatusFilter: action.payload }
    
    case 'OPEN_CREATE_MODAL':
      return { ...state, createModalOpen: true }
    
    case 'CLOSE_CREATE_MODAL':
      return { ...state, createModalOpen: false }
    
    case 'OPEN_EDIT_MODAL':
      return { 
        ...state, 
        editModalOpen: true, 
        editingTemplate: action.payload 
      }
    
    case 'CLOSE_EDIT_MODAL':
      return { 
        ...state, 
        editModalOpen: false, 
        editingTemplate: null 
      }
    
    case 'OPEN_DELETE_MODAL':
      return { 
        ...state, 
        deleteModalOpen: true, 
        deletingTemplate: action.payload 
      }
    
    case 'CLOSE_DELETE_MODAL':
      return { 
        ...state, 
        deleteModalOpen: false, 
        deletingTemplate: null 
      }
    
    case 'OPEN_COPY_MODAL':
      return { 
        ...state, 
        copyModalOpen: true, 
        copyingTemplate: action.payload 
      }
    
    case 'CLOSE_COPY_MODAL':
      return { 
        ...state, 
        copyModalOpen: false, 
        copyingTemplate: null 
      }
    
    case 'OPEN_RESCHEDULE_MODAL':
      return { 
        ...state, 
        rescheduleModalOpen: true, 
        reschedulingMessage: action.payload 
      }
    
    case 'CLOSE_RESCHEDULE_MODAL':
      return { 
        ...state, 
        rescheduleModalOpen: false, 
        reschedulingMessage: null 
      }
    
    case 'SET_CREATE_MODAL_OPEN':
      return { 
        ...state, 
        createModalOpen: action.payload 
      }
    
    case 'SET_EDIT_MODAL_OPEN':
      return { 
        ...state, 
        editModalOpen: action.payload 
      }
    
    default:
      return state
  }
}

// Context interface
interface TemplatesContextType {
  state: TemplatesState
  dispatch: React.Dispatch<TemplatesAction>
}

// Create context
const TemplatesContext = createContext<TemplatesContextType | undefined>(undefined)

// Provider component
interface TemplatesProviderProps {
  children: ReactNode
}

export function TemplatesProvider({ children }: TemplatesProviderProps) {
  const [state, dispatch] = useReducer(templatesReducer, initialState)

  return (
    <TemplatesContext.Provider value={{ state, dispatch }}>
      {children}
    </TemplatesContext.Provider>
  )
}

// Custom hook to use the context
export function useTemplatesContext() {
  const context = useContext(TemplatesContext)
  if (context === undefined) {
    throw new Error('useTemplatesContext must be used within a TemplatesProvider')
  }
  return context
} 