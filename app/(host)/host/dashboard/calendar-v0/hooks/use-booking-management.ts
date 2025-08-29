'use client'

import { useCalendar } from '../components/calendar-context'
import type { IBooking, IBookingFormData } from '../types/calendar'

export function useBookingManagement() {
  const { bookings, setLocalBookings } = useCalendar()

  const createBooking = (formData: IBookingFormData) => {
    const newBooking: IBooking = {
      id: Math.max(...bookings.map(b => b.id), 0) + 1,
      vehicleId: formData.vehicleId,
      startDate: new Date(
        formData.startDate.getFullYear(),
        formData.startDate.getMonth(),
        formData.startDate.getDate(),
        formData.startTime.hour,
        formData.startTime.minute
      ).toISOString(),
      endDate: new Date(
        formData.endDate.getFullYear(),
        formData.endDate.getMonth(),
        formData.endDate.getDate(),
        formData.endTime.hour,
        formData.endTime.minute
      ).toISOString(),
      renterName: formData.renterName,
      renterEmail: formData.renterEmail,
      status: formData.status,
      eventType: formData.eventType,
      title: formData.title,
      description: formData.description,
      amount: formData.amount,
      vehicle: { id: '', name: '', make: '', model: '', year: 0, licensePlate: '', color: '', location: '' } // Will be populated from context
    }

    setLocalBookings(prev => [...prev, newBooking])
    return newBooking
  }

  const updateBooking = (bookingId: number, updates: Partial<IBooking>) => {
    setLocalBookings(prev => 
      prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, ...updates }
          : booking
      )
    )
  }

  const deleteBooking = (bookingId: number) => {
    setLocalBookings(prev => prev.filter(booking => booking.id !== bookingId))
  }

  const duplicateBooking = (booking: IBooking) => {
    const newBooking: IBooking = {
      ...booking,
      id: Math.max(...bookings.map(b => b.id), 0) + 1,
      title: `${booking.title} (Copy)`,
    }
    setLocalBookings(prev => [...prev, newBooking])
    return newBooking
  }

  const moveBooking = (bookingId: number, newStartDate: Date, newEndDate: Date) => {
    updateBooking(bookingId, {
      startDate: newStartDate.toISOString(),
      endDate: newEndDate.toISOString()
    })
  }

  return {
    createBooking,
    updateBooking,
    deleteBooking,
    duplicateBooking,
    moveBooking,
  }
} 