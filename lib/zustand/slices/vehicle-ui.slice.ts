'use client'

import { create } from 'zustand'

export interface VehicleUIState {
  isFilterDrawerOpen: boolean
  selectedVehicleId: string | null
  
  setFilterDrawerOpen: (isOpen: boolean) => void
  setSelectedVehicleId: (id: string | null) => void
  toggleFilterDrawer: () => void
}

export const useVehicleUIStore = create<VehicleUIState>((set) => ({
  isFilterDrawerOpen: false,
  selectedVehicleId: null,
  
  setFilterDrawerOpen: (isOpen: boolean) => set({ isFilterDrawerOpen: isOpen }),
  setSelectedVehicleId: (id: string | null) => set({ selectedVehicleId: id }),
  toggleFilterDrawer: () => set((state) => ({ isFilterDrawerOpen: !state.isFilterDrawerOpen }))
})) 