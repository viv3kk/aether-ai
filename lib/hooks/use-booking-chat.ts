'use client'

import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand/store-provider'
import { chatService } from '@/lib/services/api/services/chat.service'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import type {
  SendMessageRequest,
  ReactionRequest,
} from '@/lib/services/api/models/booking.models'
import { toast } from 'sonner'
import { CHAT_POLL_INTERVAL_MS } from '@/lib/constants/polling'

export function useChatList(params: Record<string, string | number> = {}) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)
  return useInfiniteQuery({
    queryKey: ['chat-list', params],
    queryFn: async ({ pageParam = 0 }) => {
      setLoading(true)
      try {
        return await chatService.listChats({ ...params, page: pageParam })
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch chat list.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    getNextPageParam: (lastPage) => {
      // Check if there are more pages
      return lastPage.last ? undefined : lastPage.number + 1
    },
    initialPageParam: 0,
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: CHAT_POLL_INTERVAL_MS,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnReconnect: true
  })
}

/**
 * Hook for managing booking chat operations
 */
export function useBookingChat () {
  const queryClient = useQueryClient()
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  /**
   * Query for chat messages for a booking
   */
  const useChat = (bookingId: string) => {
    return useQuery({
      queryKey: ['booking-chat', bookingId],
      queryFn: async () => {
        setLoading(true)
        try {
          return await chatService.getChat(bookingId)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch chat messages.'
          setError(message)
          throw error
        } finally {
          setLoading(false)
        }
      },
      enabled: !!bookingId,
      staleTime: 60 * 1000,
      retry: 1
    })
  }

  /**
   * Query for unread chat messages for a booking
   */
  const useUnreadMessages = (bookingId: string) => {
    return useQuery({
      queryKey: ['booking-chat-unread', bookingId],
      queryFn: async () => {
        setLoading(true)
        try {
          return await chatService.getUnreadMessages(bookingId)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch unread chat messages.'
          setError(message)
          throw error
        } finally {
          setLoading(false)
        }
      },
      enabled: !!bookingId,
      staleTime: 30 * 1000,
      refetchInterval: CHAT_POLL_INTERVAL_MS,
      retry: 1
    })
  }

  /**
   * Mutation for sending a chat message
   */
  const sendMessageMutation = useMutation({
    mutationFn: async ({ bookingId, data }: { bookingId: string; data: SendMessageRequest }) => {
      setLoading(true)
      try {
        return await chatService.sendMessage(bookingId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to send chat message.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-chat'] })
      toast.success('Message sent successfully')
    }
  })

  /**
   * Mutation for reacting to a message
   */
  const reactToMessageMutation = useMutation({
    mutationFn: async ({ bookingId, data }: { bookingId: string; data: ReactionRequest }) => {
      setLoading(true)
      try {
        return await chatService.reactToMessage(bookingId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to react to message.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-chat'] })
      toast.success('Reaction added successfully')
    }
  })

  /**
   * Mutation for marking messages as read
   */
  const markMessageAsReadMutation = useMutation({
    mutationFn: async ({ bookingId }: { bookingId: string }) => {
      setLoading(true)
      try {
        return await chatService.markMessageAsRead(bookingId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to mark message as read.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-chat'] })
      toast.success('Message marked as read')
    }
  })
  const sendMessage = async (bookingId: string, data: SendMessageRequest) => {
    return sendMessageMutation.mutateAsync({ bookingId, data })
  }

  const reactToMessage = async (bookingId: string, data: ReactionRequest) => {
    return reactToMessageMutation.mutateAsync({ bookingId, data })
  }

  const markMessageAsRead = async (bookingId: string) => {
    return markMessageAsReadMutation.mutateAsync({ bookingId })
  }

  return {
    useChat,
    useUnreadMessages,
    sendMessageMutation,
    reactToMessageMutation,
    markMessageAsReadMutation,
    sendMessage,
    reactToMessage,
    markMessageAsRead,
    isSendingMessage: sendMessageMutation.isPending,
    isReactingToMessage: reactToMessageMutation.isPending,
    isMarkingMessageAsRead: markMessageAsReadMutation.isPending
  }
} 