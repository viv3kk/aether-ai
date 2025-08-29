'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAppStore } from '@/lib/zustand/store-provider'
import { maintenanceService } from '@/lib/services/api/services/maintenance.service'
import { ApiError } from '@/lib/services/api/interceptors'
import type { StoreState } from '@/lib/zustand/store'
import {
  CreateOrUpdateMaintenanceRequest,
  MarkMaintenanceAsCompletedRequest,
} from '@/lib/services/api/models/maintenance.models'

/**
 * Hook for managing maintenance records for a specific vehicle
 */
export function useVehicleMaintenance(vehicleId: string) {
  const queryClient = useQueryClient()
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  // Query for getting maintenance records
  const { data: maintenanceRecords, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['maintenance', 'vehicle', vehicleId],
    queryFn: async () => {
      setLoading(true)
      try {
        return await maintenanceService.getMaintenanceByVehicle(vehicleId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch maintenance records.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: !!vehicleId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })

  // Mutation for creating maintenance record
  const createMaintenanceMutation = useMutation({
    mutationFn: async (data: CreateOrUpdateMaintenanceRequest) => {
      setLoading(true)
      try {
        return await maintenanceService.createMaintenance(vehicleId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to create maintenance record.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'vehicle', vehicleId] })
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'stats', vehicleId] })
    }
  })

  // Mutation for updating maintenance record
  const updateMaintenanceMutation = useMutation({
    mutationFn: async ({ maintenanceId, data }: { maintenanceId: string; data: CreateOrUpdateMaintenanceRequest }) => {
      setLoading(true)
      try {
        return await maintenanceService.updateMaintenance(vehicleId, maintenanceId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to update maintenance record.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'vehicle', vehicleId] })
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'stats', vehicleId] })
    }
  })

  // Mutation for deactivating maintenance record
  const deactivateMaintenanceMutation = useMutation({
    mutationFn: async (maintenanceId: string) => {
      setLoading(true)
      try {
        return await maintenanceService.deactivateMaintenance(vehicleId, maintenanceId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to deactivate maintenance record.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'vehicle', vehicleId] })
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'stats', vehicleId] })
    }
  })

  // Mutation for marking maintenance as completed
  const markAsCompletedMutation = useMutation({
    mutationFn: async (data: MarkMaintenanceAsCompletedRequest) => {
      setLoading(true)
      try {
        return await maintenanceService.markMaintenanceAsCompleted(vehicleId, data)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to mark maintenance as completed.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'vehicle', vehicleId] })
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'records', vehicleId] })
      queryClient.invalidateQueries({ queryKey: ['maintenance', 'stats', vehicleId] })
    }
  })

  return {
    maintenanceRecords,
    isLoading,
    isError,
    error,
    refetch,
    createMaintenance: createMaintenanceMutation.mutate,
    updateMaintenance: updateMaintenanceMutation.mutate,
    deactivateMaintenance: deactivateMaintenanceMutation.mutate,
    markAsCompleted: markAsCompletedMutation.mutate,
    isCreating: createMaintenanceMutation.isPending,
    isUpdating: updateMaintenanceMutation.isPending,
    isDeactivating: deactivateMaintenanceMutation.isPending,
    isMarkingCompleted: markAsCompletedMutation.isPending
  }
}

/**
 * Hook for getting maintenance statistics for a specific vehicle
 */
export function useMaintenanceStats(vehicleId: string) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  const { data: stats, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['maintenance', 'stats', vehicleId],
    queryFn: async () => {
      setLoading(true)
      try {
        return await maintenanceService.getMaintenanceStats(vehicleId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch maintenance statistics.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: !!vehicleId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })

  return {
    stats,
    isLoading,
    isError,
    error,
    refetch
  }
}

/**
 * Hook for getting maintenance record history for a specific vehicle
 */
export function useMaintenanceRecordHistory(vehicleId: string) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  const { data: recordHistory, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['maintenance', 'records', vehicleId],
    queryFn: async () => {
      setLoading(true)
      try {
        return await maintenanceService.getMaintenanceRecordHistory(vehicleId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch maintenance record history.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: !!vehicleId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })

  return {
    recordHistory,
    isLoading,
    isError,
    error,
    refetch
  }
}

/**
 * Hook for getting a specific maintenance record by ID
 */
export function useMaintenanceRecord(vehicleId: string, maintenanceId: string) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  const { data: maintenanceRecord, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['maintenance', 'record', vehicleId, maintenanceId],
    queryFn: async () => {
      setLoading(true)
      try {
        return await maintenanceService.getMaintenanceById(vehicleId, maintenanceId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch maintenance record.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: !!vehicleId && !!maintenanceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })

  return {
    maintenanceRecord,
    isLoading,
    isError,
    error,
    refetch
  }
}

/**
 * Hook for getting a specific maintenance record history by ID
 */
export function useMaintenanceRecordHistoryById(vehicleId: string, recordId: string) {
  const setLoading = useAppStore((state: StoreState) => state.setLoading)
  const setError = useAppStore((state: StoreState) => state.setError)

  const { data: recordHistoryItem, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['maintenance', 'record-history', vehicleId, recordId],
    queryFn: async () => {
      setLoading(true)
      try {
        return await maintenanceService.getMaintenanceRecordById(vehicleId, recordId)
      } catch (error) {
        const message = error instanceof ApiError
          ? error.message
          : 'Failed to fetch maintenance record history item.'
        setError(message)
        throw error
      } finally {
        setLoading(false)
      }
    },
    enabled: !!vehicleId && !!recordId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })

  return {
    recordHistoryItem,
    isLoading,
    isError,
    error,
    refetch
  }
}

/**
 * Combined hook for comprehensive maintenance management
 */
export function useMaintenanceManagement(vehicleId: string) {
  const maintenanceHook = useVehicleMaintenance(vehicleId)
  const statsHook = useMaintenanceStats(vehicleId)
  const recordHistoryHook = useMaintenanceRecordHistory(vehicleId)

  return {
    // Maintenance records
    maintenanceRecords: maintenanceHook.maintenanceRecords,
    
    // Statistics
    stats: statsHook.stats,
    
    // Record history
    recordHistory: recordHistoryHook.recordHistory,
    
    // Loading states
    isLoadingRecords: maintenanceHook.isLoading,
    isLoadingStats: statsHook.isLoading,
    isLoadingHistory: recordHistoryHook.isLoading,
    
    // Error states
    recordsError: maintenanceHook.error,
    statsError: statsHook.error,
    historyError: recordHistoryHook.error,
    
    // Actions
    createMaintenance: maintenanceHook.createMaintenance,
    updateMaintenance: maintenanceHook.updateMaintenance,
    deactivateMaintenance: maintenanceHook.deactivateMaintenance,
    markAsCompleted: maintenanceHook.markAsCompleted,
    
    // Action states
    isCreating: maintenanceHook.isCreating,
    isUpdating: maintenanceHook.isUpdating,
    isDeactivating: maintenanceHook.isDeactivating,
    isMarkingCompleted: maintenanceHook.isMarkingCompleted,
    
    // Refetch functions
    refetchRecords: maintenanceHook.refetch,
    refetchStats: statsHook.refetch,
    refetchHistory: recordHistoryHook.refetch,
    
    // Convenience method to refetch all data
    refetchAll: () => {
      maintenanceHook.refetch()
      statsHook.refetch()
      recordHistoryHook.refetch()
    }
  }
} 