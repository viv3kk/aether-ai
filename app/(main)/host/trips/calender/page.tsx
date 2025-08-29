'use client'

import { useRef, useEffect, useState } from 'react'
import { addDays, format, isWeekend } from 'date-fns'

export default function TripsCalendarPage() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [isScrolledToToday, setIsScrolledToToday] = useState(false)
  
  // Generate 365 days from today
  const today = new Date()
  const days = Array.from({ length: 365 }, (_, i) => {
    const date = addDays(today, i)
    return {
      date,
      isToday: i === 0,
      isWeekend: isWeekend(date),
      month: format(date, 'MMMM yyyy'),
      dayName: format(date, 'EEE'),
      dayNumber: format(date, 'd'),
      isStartOfMonth: date.getDate() === 1 || i === 0,
    }
  })

  // Group days by month for the month headers
  const months: Array<{ name: string, days: number }> = []
  days.forEach(day => {
    if (day.isStartOfMonth || months.length === 0) {
      months.push({ name: day.month, days: 0 })
    }
    months[months.length - 1].days++
  })

  // Dummy vehicle data
  const vehicles = [
    {
      id: 1,
      make: 'Audi',
      model: 'A5',
      year: '2023',
      licensePlate: 'STV2242',
      prices: Array(365).fill(105),
      bookings: [
        { start: 0, end: 14 }  // Booked for 15 days from today
      ]
    },
    {
      id: 2,
      make: 'Chevrolet',
      model: 'Corvette',
      year: '2020',
      licensePlate: 'VVH8441',
      prices: Array(365).fill(200),
      bookings: [
        { start: 0, end: 3 }  // Booked for 4 days from today
      ]
    },
    {
      id: 3,
      make: 'Toyota',
      model: 'Highlander Hybrid',
      year: '2024',
      licensePlate: 'VWJ0311',
      prices: Array(365).fill(80),
      bookings: [
        { start: 0, end: 2 },  // Booked for 3 days from today
        { start: 5, end: 8 }   // Booked from day 6 to day 9
      ]
    },
    {
      id: 4,
      make: 'Tesla',
      model: 'Model 3',
      year: '2022',
      licensePlate: 'ELC4233',
      prices: Array(365).fill(150),
      bookings: []
    },
    {
      id: 5,
      make: 'Honda',
      model: 'CR-V',
      year: '2021',
      licensePlate: 'HND7856',
      prices: Array(365).fill(95),
      bookings: [
        { start: 10, end: 17 }  // Booked from day 11 to day 18
      ]
    },
  ]

  // Scroll to today's date when component mounts
  const scrollToToday = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0
    }
  }

  useEffect(() => {
    if (!isScrolledToToday) {
      scrollToToday()
      setIsScrolledToToday(true)
    }
  }, [isScrolledToToday])

  // Function to check if a day is booked for a vehicle
  const isBooked = (vehicleId: number, dayIndex: number) => {
    const vehicle = vehicles.find(v => v.id === vehicleId)
    if (!vehicle) return { isBooked: false }
    
    const booking = vehicle.bookings.find(
      b => dayIndex >= b.start && dayIndex <= b.end
    )
    
    if (!booking) return { isBooked: false }
    
    return {
      isBooked: true,
      isStart: dayIndex === booking.start,
      isEnd: dayIndex === booking.end
    }
  }

  // Generate vehicle thumbnail background colors based on make
  const getThumbColor = (make: string) => {
    const colors = {
      'Audi': 'bg-blue-100 text-blue-700',
      'Chevrolet': 'bg-red-100 text-red-700',
      'Toyota': 'bg-green-100 text-green-700',
      'Tesla': 'bg-purple-100 text-purple-700',
      'Honda': 'bg-orange-100 text-orange-700',
    }
    return colors[make as keyof typeof colors] || 'bg-gray-200 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Top filter bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3 flex items-center space-x-2">
        <button className="p-2 border border-gray-300 rounded-full hover:bg-gray-100">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
          </svg>
        </button>
        
        <div className="relative flex-grow max-w-md">
          <input 
            type="text" 
            placeholder="Make, model, plate #" 
            className="w-full px-4 py-2 border border-gray-300 rounded-md pl-10"
          />
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 absolute left-3 top-2.5 text-gray-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
        </div>
        
        <button className="px-4 py-2 border border-gray-300 rounded-md flex items-center">
          <span>Sort</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
        
        <button className="px-4 py-2 border border-gray-300 rounded-md flex items-center bg-gray-800 text-white">
          <span>Listing Status (1)</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
        
        <button className="px-4 py-2 border border-gray-300 rounded-md flex items-center">
          <span>Vehicle</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
        
        <button className="px-4 py-2 border border-gray-300 rounded-md flex items-center">
          <span>City</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
      </div>
      
      {/* Alert/Info bar */}
      <div className="bg-blue-50 p-4 flex items-center text-blue-900">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mr-2 text-blue-500">
          <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
        </svg>
        <span>Complete checklist to become a calendar and pricing pro.</span>
        <button className="ml-4 px-4 py-1.5 bg-white border border-gray-300 rounded-md text-sm">
          Complete checklist
        </button>
      </div>
    
      {/* Month selector */}
      <div className="p-4 border-b border-gray-200 bg-white flex items-center">
        <div className="flex items-center mr-4">
          <span className="font-semibold mr-2">{format(today, 'MMMM yyyy')}</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </div>
        <button className="p-2 border border-gray-300 rounded-md">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
          </svg>
        </button>
      </div>
      
      {/* Main calendar grid */}
      <div className="flex h-[calc(100vh-220px)]">
        {/* Fixed vehicle sidebar */}
        <div className="sticky left-0 w-[180px] bg-white z-10 border-r border-gray-200 flex-shrink-0">
          {/* Empty cell for alignment with calendar headers */}
          <div className="h-[100px] border-b border-gray-200"></div>
          
          {/* Vehicle rows */}
          {vehicles.map(vehicle => (
            <div key={vehicle.id} className="h-16 p-2 border-b border-gray-200 flex items-center">
              <div className={`w-16 h-12 rounded flex items-center justify-center mr-2 text-sm font-medium ${getThumbColor(vehicle.make)}`}>
                {vehicle.make.substring(0, 1)}
              </div>
              <div className="overflow-hidden">
                <div className="font-semibold text-sm truncate">{vehicle.make} {vehicle.model}</div>
                <div className="text-xs text-gray-500">{vehicle.licensePlate}</div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Scrollable calendar area */}
        <div className="overflow-x-auto flex-grow" ref={scrollRef}>
          <div className="inline-block min-w-max">
            {/* Month headers */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-200 h-10 flex">
              {months.map((month, index) => (
                <div 
                  key={index} 
                  className="h-full flex items-center justify-center font-semibold text-sm"
                  style={{ width: `${month.days * 80}px` }}
                >
                  {month.name}
                </div>
              ))}
            </div>
            
            {/* Day headers */}
            <div className="sticky top-10 z-10 bg-white h-[60px] flex">
              {days.map((day, index) => (
                <div 
                  key={index} 
                  className={`w-20 flex flex-col items-center justify-center border-b border-r border-gray-200
                    ${day.isWeekend ? 'bg-gray-50' : ''}
                  `}
                >
                  <div className="text-xs font-medium text-gray-500">{day.dayName}</div>
                  <div className={`
                    mt-1 w-7 h-7 flex items-center justify-center
                    ${day.isToday ? 'bg-gray-800 text-white rounded-full' : ''}
                  `}>
                    {day.dayNumber}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Calendar body */}
            {vehicles.map(vehicle => (
              <div key={vehicle.id} className="flex">
                {days.map((day, dayIndex) => {
                  const bookingStatus = isBooked(vehicle.id, dayIndex);
                  
                  return (
                    <div 
                      key={dayIndex} 
                      className={`w-20 h-16 border-b border-r border-gray-200 flex items-center justify-center relative
                        ${day.isWeekend ? 'bg-gray-50' : ''}
                      `}
                    >
                      {/* Price */}
                      <span className="text-sm">US${vehicle.prices[dayIndex]}</span>
                      
                      {/* Booking indicator */}
                      {bookingStatus.isBooked && (
                        <>
                          {/* Booking line */}
                          <div className="absolute top-1/2 h-0.5 bg-gray-300 z-0"
                            style={{
                              left: bookingStatus.isStart ? '50%' : '0',
                              right: bookingStatus.isEnd ? '50%' : '0',
                            }}
                          ></div>
                          
                          {/* Start indicator */}
                          {bookingStatus.isStart && (
                            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-gray-800 rounded-full z-10"></div>
                          )}
                          
                          {/* End indicator */}
                          {bookingStatus.isEnd && (
                            <div className="absolute right-1/2 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-gray-400 rounded-full z-10"></div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 