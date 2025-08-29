'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand/store-provider'
import { bookingService } from '@/lib/services/api/services/booking.service'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import type { 
  AddNotesRequest,
  CancelBookingRequest,
  BookingDetailResponse,
  VerifyDocumentsRequest,
  UpdateCheckInOutDetailRequest,
  CheckInOutDetailDTO,
  Pageable,
  MultiValueMapStringString,
} from '@/lib/services/api/models/booking.models'
import { toast } from 'sonner'

/**
 * Simple filter interface for easier usage
 */
export interface BookingFilters {
  status?: string
  vehicleId?: string
  startDate?: string
  endDate?: string
  search?: string
}

/**
 * Hook for managing booking operations
 */
export function useBooking() {
  const queryClient = useQueryClient()
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  /**
   * Query for booking list with filtering and pagination
   */
  const useBookingList = (
    filters?: BookingFilters,
    pageable?: Pageable
  ) => {
    return useQuery({
      queryKey: ['bookings', 'list', filters, pageable],
      queryFn: async () => {
        setLoading(true)
        try {
          const requestParams = filters ? bookingService.createRequestParams(filters) : undefined
          return await bookingService.getBookings(requestParams, pageable)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch booking list.'
          setError(message)
          throw error
        } finally {
          setLoading(false)
        }
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1
    })
  }

  /**
   * Query for booking list with raw OpenAPI parameters
   */
  const useBookingListRaw = (
    requestParams?: MultiValueMapStringString | Record<string, string>,
    pageable?: Pageable
  ) => {
    return useQuery({
      queryKey: ['bookings', 'list-raw', requestParams, pageable],
      queryFn: async () => {
        setLoading(true)
        try {
          return await bookingService.getBookings(requestParams, pageable)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch booking list.'
          setError(message)
          throw error
        } finally {
          setLoading(false)
        }
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1
    })
  }

  /**
   * Query for single booking details
   */
  const useBookingById = (bookingId: string) => {
    return useQuery({
      queryKey: ['bookings', bookingId],
      queryFn: async () => {
        setLoading(true)
        try {
          return await bookingService.getBookingById(bookingId)
        } catch (error) {
          const message = error instanceof ApiError
            ? error.message
            : 'Failed to fetch booking details.'
          setError(message)
          throw error
        } finally {
          setLoading(false)
        }
      },
      enabled: !!bookingId,
      staleTime: 5 * 60 * 1000,
      retry: 1
    })
  }

  /**
   * Mutation for adding notes to a booking
   */
  const addNotesMutation = useMutation({
    mutationFn: async ({ bookingId, data }: { bookingId: string; data: AddNotesRequest }) => {
      setLoading(true)
      try {
        return await bookingService.addNotes(bookingId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to add notes to booking.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      // Invalidate booking queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Notes added successfully')
    }
  })

  /**
   * Mutation for cancelling a booking
   */
  const cancelBookingMutation = useMutation({
    mutationFn: async ({ bookingId, data }: { bookingId: string; data: CancelBookingRequest }) => {
      setLoading(true)
      try {
        return await bookingService.cancelBooking(bookingId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to cancel booking.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSuccess: (data: BookingDetailResponse) => {
      // Invalidate booking queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Booking cancelled successfully')
    }
  })

  /**
   * Mutation for verifying documents
   */
  const verifyDocumentsMutation = useMutation({
    mutationFn: async ({ bookingId, data }: { bookingId: string; data: VerifyDocumentsRequest }) => {
      setLoading(true)
      try {
        return await bookingService.verifyDocuments(bookingId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to verify document.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSuccess: (data: BookingDetailResponse) => {
      // Invalidate booking queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Document verification status updated successfully')
    }
  })

  /**
   * Mutation for updating check-in-out detail
   */
  const updateCheckInOutDetailMutation = useMutation({
    mutationFn: async ({ bookingId, data }: { bookingId: string; data: UpdateCheckInOutDetailRequest }) => {
      setLoading(true)
      try {
        return await bookingService.updateCheckInOutDetail(bookingId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to update check-in-out detail.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSuccess: (data: CheckInOutDetailDTO) => {
      // Invalidate booking queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Check-in-out detail updated successfully')
    }
  })

  /**
   * Mutation for migrating bookings
   */
  const migrateBookingsMutation = useMutation({
    mutationFn: async () => {
      setLoading(true)
      try {
        return await bookingService.migrateBookings()
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to migrate bookings.'
        setError(message)
        toast.error(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      // Invalidate booking queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      toast.success('Bookings migrated successfully')
    }
  })

  /**
   * Helper function to add notes to a booking
   */
  const addNotes = async (bookingId: string, data: AddNotesRequest) => {
    return addNotesMutation.mutateAsync({ bookingId, data })
  }

  /**
   * Helper function to cancel a booking
   */
  const cancelBooking = async (bookingId: string, data: CancelBookingRequest) => {
    return cancelBookingMutation.mutateAsync({ bookingId, data })
  }

  /**
   * Helper function to verify documents
   */
  const verifyDocuments = async (bookingId: string, data: VerifyDocumentsRequest) => {
    return verifyDocumentsMutation.mutateAsync({ bookingId, data })
  }

  /**
   * Helper function to update check-in-out detail
   */
  const updateCheckInOutDetail = async (bookingId: string, data: UpdateCheckInOutDetailRequest) => {
    return updateCheckInOutDetailMutation.mutateAsync({ bookingId, data })
  }

  /**
   * Helper function to migrate bookings
   */
  const migrateBookings = async () => {
    return migrateBookingsMutation.mutateAsync()
  }

  /**
   * Helper function to create pageable object
   */
  const createPageable = (page: number = 0, size: number = 20, sort?: string[]): Pageable => {
    return { page, size, sort }
  }

  return {
    // Query hooks
    useBookingList,
    useBookingListRaw,
    useBookingById,
    
    // Booking operations
    addNotes,
    cancelBooking,
    verifyDocuments,
    updateCheckInOutDetail,
    migrateBookings,
    
    // Helper functions
    createPageable,
    createRequestParams: bookingService.createRequestParams,
    
    // Loading states
    isAddingNotes: addNotesMutation.isPending,
    isCancellingBooking: cancelBookingMutation.isPending,
    isVerifyingDocuments: verifyDocumentsMutation.isPending,
    isUpdatingCheckInOutDetail: updateCheckInOutDetailMutation.isPending,
    isMigratingBookings: migrateBookingsMutation.isPending,
    
    // Direct access to mutations if needed
    addNotesMutation,
    cancelBookingMutation,
    verifyDocumentsMutation,
    updateCheckInOutDetailMutation,
    migrateBookingsMutation,

    // For backward compatibility
    verifyDocument: verifyDocuments,
    verifyInsurance: verifyDocuments,
    updateCheckInDocument: updateCheckInOutDetail,
    isVerifyingDocument: verifyDocumentsMutation.isPending,
    isVerifyingInsurance: verifyDocumentsMutation.isPending,
    isUpdatingCheckInDocument: updateCheckInOutDetailMutation.isPending,
    verifyDocumentMutation: verifyDocumentsMutation,
    verifyInsuranceMutation: verifyDocumentsMutation,
    updateCheckInDocumentMutation: updateCheckInOutDetailMutation
  }
} 