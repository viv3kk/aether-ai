import type { IVehicle, IBooking, TBookingStatus, TEventType } from '../types/calendar'

export const VEHICLES_MOCK: IVehicle[] = [
  {
    id: "v1",
    name: "RAV4",
    make: "Toyota",
    model: "RAV4",
    year: 2023,
    licensePlate: "ABC123",
    color: "Blue",
    location: "Downtown"
  },
  {
    id: "v2",
    name: "Camry",
    make: "Toyota",
    model: "Camry",
    year: 2022,
    licensePlate: "DEF456",
    color: "White",
    location: "Airport"
  },
  {
    id: "v3",
    name: "Civic",
    make: "Honda", 
    model: "Civic",
    year: 2023,
    licensePlate: "GHI789",
    color: "Red",
    location: "Downtown"
  },
  {
    id: "v4",
    name: "Corolla",
    make: "Toyota",
    model: "Corolla", 
    year: 2022,
    licensePlate: "JKL012",
    color: "Silver",
    location: "Airport"
  },
  {
    id: "v5",
    name: "Ford F-150",
    make: "Ford",
    model: "F-150",
    year: 2023,
    licensePlate: "MNO345",
    color: "Black",
    location: "Downtown"
  },
  {
    id: "v6",
    name: "Tesla Model 3",
    make: "Tesla",
    model: "Model 3",
    year: 2024,
    licensePlate: "TESLA1",
    color: "Red",
    location: "Downtown"
  },
  {
    id: "v7",
    name: "Highlander",
    make: "Toyota",
    model: "Highlander",
    year: 2023,
    licensePlate: "HIGH123",
    color: "Gray",
    location: "Airport"
  },
  {
    id: "v8",
    name: "Accord",
    make: "Honda",
    model: "Accord",
    year: 2022,
    licensePlate: "ACCORD1",
    color: "Blue",
    location: "Downtown"
  }
]

const RENTER_NAMES = [
  "John D.",
  "Alice B.", 
  "Michael S.",
  "Sarah W.",
  "David L.",
  "Emma T.",
  "James R.",
  "Lisa M.",
  "Robert K.",
  "Jennifer H.",
  "Mark C.",
  "Anna F.",
  "Peter G.",
  "Kate N.",
  "Tom V.",
  "Sofia Z.",
  "Chris P.",
  "Maya L.",
  "Alex R.",
  "Jessica K."
]

const EVENT_TYPES: TEventType[] = ["booking", "maintenance", "blocked"]
const STATUSES: TBookingStatus[] = ["pending", "confirmed", "cancelled", "completed"]

// Seeded random function for deterministic results
class SeededRandom {
  private seed: number

  constructor(seed: number) {
    this.seed = seed
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280
    return this.seed / 233280
  }
}

// Generate comprehensive mock data for multiple months
const generateBookings = (): IBooking[] => {
  const bookings: IBooking[] = []
  let currentId = 1
  
  // Use a fixed seed for deterministic results
  const random = new SeededRandom(12345)
  
  // Generate data for May 2025 to August 2025 (4 months)
  const months = [
    { year: 2025, month: 4 }, // May
    { year: 2025, month: 5 }, // June  
    { year: 2025, month: 6 }, // July
    { year: 2025, month: 7 }  // August
  ]

  months.forEach(({ year, month }) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    
    // Add some random single-day bookings throughout each month
    for (let day = 1; day <= daysInMonth; day++) {
      // 40% chance of having a booking on any given day
      if (random.next() < 0.4) {
        const vehicle = VEHICLES_MOCK[Math.floor(random.next() * VEHICLES_MOCK.length)]
        const eventType = EVENT_TYPES[Math.floor(random.next() * EVENT_TYPES.length)]
        const status = STATUSES[Math.floor(random.next() * STATUSES.length)]
        const renterName = RENTER_NAMES[Math.floor(random.next() * RENTER_NAMES.length)]
        
        const startDate = new Date(year, month, day, 9 + Math.floor(random.next() * 8), 0, 0)
        const endDate = new Date(startDate)
        endDate.setHours(startDate.getHours() + 2 + Math.floor(random.next() * 6))
        
        let title = ""
        let description = ""
        
        switch (eventType) {
          case "booking":
            title = `${vehicle.name} - ${renterName}`
            description = `Rental booking for ${vehicle.make} ${vehicle.model}`
            break
          case "maintenance":
            title = `${vehicle.name} - Maintenance`
            description = `Scheduled maintenance for ${vehicle.make} ${vehicle.model}`
            break
          case "blocked":
            title = `${vehicle.name} - Blocked`
            description = `Vehicle temporarily unavailable`
            break
        }
        
        bookings.push({
          id: currentId++,
          vehicleId: vehicle.id,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          renterName: eventType === 'booking' ? renterName : '',
          renterEmail: eventType === 'booking' ? `${renterName.toLowerCase().replace(' ', '.')}@email.com` : '',
          status,
          eventType,
          title,
          description,
          amount: eventType === 'booking' ? Math.floor(random.next() * 200) + 50 : 0,
          vehicle
        })
      }
    }
  })

  // Add specific test scenarios for June 2025
  const juneTestBookings: IBooking[] = [
    // Multi-day overlapping events to test overlay positioning
    {
      id: currentId++,
      vehicleId: "v4",
      startDate: new Date(2025, 5, 1, 9, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 6, 9, 0, 0).toISOString(),
      renterName: "",
      renterEmail: "",
      status: "confirmed",
      eventType: "blocked",
      title: "Corolla - Blocked",
      description: "Extended maintenance period",
      amount: 0,
      vehicle: VEHICLES_MOCK[3]
    },
    {
      id: currentId++,
      vehicleId: "v1",
      startDate: new Date(2025, 5, 2, 10, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 7, 15, 0, 0).toISOString(),
      renterName: "John D.",
      renterEmail: "john.d@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "RAV4 - John D.",
      description: "Extended vacation rental",
      amount: 720,
      vehicle: VEHICLES_MOCK[0]
    },
    {
      id: currentId++,
      vehicleId: "v6",
      startDate: new Date(2025, 5, 3, 8, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 5, 20, 0, 0).toISOString(),
      renterName: "Emma T.",
      renterEmail: "emma.t@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Tesla Model 3 - Emma T.",
      description: "Business trip rental",
      amount: 450,
      vehicle: VEHICLES_MOCK[5]
    },
    
    // Multiple events on same day to test cramping
    {
      id: currentId++,
      vehicleId: "v2",
      startDate: new Date(2025, 5, 10, 9, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 10, 12, 0, 0).toISOString(),
      renterName: "Alice B.",
      renterEmail: "alice.b@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Camry - Alice B.",
      description: "Morning appointment",
      amount: 80,
      vehicle: VEHICLES_MOCK[1]
    },
    {
      id: currentId++,
      vehicleId: "v3",
      startDate: new Date(2025, 5, 10, 10, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 10, 14, 0, 0).toISOString(),
      renterName: "",
      renterEmail: "",
      status: "confirmed",
      eventType: "maintenance",
      title: "Civic - Maintenance",
      description: "Routine service",
      amount: 0,
      vehicle: VEHICLES_MOCK[2]
    },
    {
      id: currentId++,
      vehicleId: "v5",
      startDate: new Date(2025, 5, 10, 13, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 10, 18, 0, 0).toISOString(),
      renterName: "Michael S.",
      renterEmail: "michael.s@email.com",
      status: "pending",
      eventType: "booking",
      title: "Ford F-150 - Michael S.",
      description: "Moving day rental",
      amount: 150,
      vehicle: VEHICLES_MOCK[4]
    },
    {
      id: currentId++,
      vehicleId: "v7",
      startDate: new Date(2025, 5, 10, 15, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 10, 17, 0, 0).toISOString(),
      renterName: "Sarah W.",
      renterEmail: "sarah.w@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Highlander - Sarah W.",
      description: "Family outing",
      amount: 120,
      vehicle: VEHICLES_MOCK[6]
    },
    {
      id: currentId++,
      vehicleId: "v8",
      startDate: new Date(2025, 5, 10, 16, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 10, 19, 0, 0).toISOString(),
      renterName: "",
      renterEmail: "",
      status: "confirmed",
      eventType: "blocked",
      title: "Accord - Blocked",
      description: "Inspection required",
      amount: 0,
      vehicle: VEHICLES_MOCK[7]
    },

    // Week-spanning events
    {
      id: currentId++,
      vehicleId: "v2",
      startDate: new Date(2025, 5, 16, 9, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 20, 18, 0, 0).toISOString(),
      renterName: "David L.",
      renterEmail: "david.l@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Camry - David L.",
      description: "Business week rental",
      amount: 600,
      vehicle: VEHICLES_MOCK[1]
    },

    // Month-end spanning events
    {
      id: currentId++,
      vehicleId: "v5",
      startDate: new Date(2025, 5, 29, 10, 0, 0).toISOString(),
      endDate: new Date(2025, 6, 2, 16, 0, 0).toISOString(),
      renterName: "Jennifer H.",
      renterEmail: "jennifer.h@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Ford F-150 - Jennifer H.",
      description: "Summer vacation trip",
      amount: 450,
      vehicle: VEHICLES_MOCK[4]
    }
  ]

  // Add July 2025 specific scenarios
  const julyTestBookings: IBooking[] = [
    // Independence Day weekend bookings
    {
      id: currentId++,
      vehicleId: "v1",
      startDate: new Date(2025, 6, 3, 8, 0, 0).toISOString(),
      endDate: new Date(2025, 6, 7, 20, 0, 0).toISOString(),
      renterName: "Mark C.",
      renterEmail: "mark.c@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "RAV4 - Mark C.",
      description: "Independence Day weekend",
      amount: 480,
      vehicle: VEHICLES_MOCK[0]
    },
    {
      id: currentId++,
      vehicleId: "v6",
      startDate: new Date(2025, 6, 4, 9, 0, 0).toISOString(),
      endDate: new Date(2025, 6, 6, 18, 0, 0).toISOString(),
      renterName: "Anna F.",
      renterEmail: "anna.f@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Tesla Model 3 - Anna F.",
      description: "Holiday getaway",
      amount: 360,
      vehicle: VEHICLES_MOCK[5]
    },

    // Multiple overlapping multi-day events
    {
      id: currentId++,
      vehicleId: "v3",
      startDate: new Date(2025, 6, 10, 9, 0, 0).toISOString(),
      endDate: new Date(2025, 6, 15, 17, 0, 0).toISOString(),
      renterName: "",
      renterEmail: "",
      status: "confirmed",
      eventType: "maintenance",
      title: "Civic - Extended Maintenance",
      description: "Major service and repairs",
      amount: 0,
      vehicle: VEHICLES_MOCK[2]
    },
    {
      id: currentId++,
      vehicleId: "v4",
      startDate: new Date(2025, 6, 12, 8, 0, 0).toISOString(),
      endDate: new Date(2025, 6, 18, 19, 0, 0).toISOString(),
      renterName: "Peter G.",
      renterEmail: "peter.g@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Corolla - Peter G.",
      description: "Business conference week",
      amount: 720,
      vehicle: VEHICLES_MOCK[3]
    },
    {
      id: currentId++,
      vehicleId: "v7",
      startDate: new Date(2025, 6, 14, 10, 0, 0).toISOString(),
      endDate: new Date(2025, 6, 17, 15, 0, 0).toISOString(),
      renterName: "Kate N.",
      renterEmail: "kate.n@email.com",
      status: "pending",
      eventType: "booking",
      title: "Highlander - Kate N.",
      description: "Family reunion trip",
      amount: 420,
      vehicle: VEHICLES_MOCK[6]
    }
  ]

  // NEW: Comprehensive edge case testing data
  const edgeCaseTestBookings: IBooking[] = [
    // EDGE CASE 1: Events that span exact row boundaries (Sunday to Monday)
    {
      id: currentId++,
      vehicleId: "v2",
      startDate: new Date(2025, 5, 7, 10, 0, 0).toISOString(), // June 7 (Saturday)
      endDate: new Date(2025, 5, 9, 16, 0, 0).toISOString(),   // June 9 (Monday) - crosses row boundary
      renterName: "Tom V.",
      renterEmail: "tom.v@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Camry - Tom V.",
      description: "Weekend border test",
      amount: 280,
      vehicle: VEHICLES_MOCK[1]
    },
    
    // EDGE CASE 2: Event spanning end of month to start of next month
    {
      id: currentId++,
      vehicleId: "v8",
      startDate: new Date(2025, 5, 30, 8, 0, 0).toISOString(), // June 30
      endDate: new Date(2025, 6, 1, 20, 0, 0).toISOString(),   // July 1
      renterName: "Sofia Z.",
      renterEmail: "sofia.z@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Accord - Sofia Z.",
      description: "Month boundary test",
      amount: 150,
      vehicle: VEHICLES_MOCK[7]
    },

    // EDGE CASE 3: Very long spans (2+ weeks)
    {
      id: currentId++,
      vehicleId: "v7",
      startDate: new Date(2025, 6, 1, 9, 0, 0).toISOString(),   // July 1
      endDate: new Date(2025, 6, 21, 18, 0, 0).toISOString(),   // July 21 (3 weeks)
      renterName: "Chris P.",
      renterEmail: "chris.p@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Highlander - Chris P.",
      description: "Extended summer vacation",
      amount: 1800,
      vehicle: VEHICLES_MOCK[6]
    },

    // EDGE CASE 4: Multiple overlapping events on same day (stress test June 15)
    {
      id: currentId++,
      vehicleId: "v1",
      startDate: new Date(2025, 5, 15, 8, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 15, 10, 0, 0).toISOString(),
      renterName: "Maya L.",
      renterEmail: "maya.l@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "RAV4 - Maya L.",
      description: "Morning pickup",
      amount: 60,
      vehicle: VEHICLES_MOCK[0]
    },
    {
      id: currentId++,
      vehicleId: "v3",
      startDate: new Date(2025, 5, 15, 9, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 15, 11, 0, 0).toISOString(),
      renterName: "",
      renterEmail: "",
      status: "confirmed",
      eventType: "maintenance",
      title: "Civic - Quick Service",
      description: "Oil change",
      amount: 0,
      vehicle: VEHICLES_MOCK[2]
    },
    {
      id: currentId++,
      vehicleId: "v4",
      startDate: new Date(2025, 5, 15, 12, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 15, 14, 0, 0).toISOString(),
      renterName: "Alex R.",
      renterEmail: "alex.r@email.com",
      status: "pending",
      eventType: "booking",
      title: "Corolla - Alex R.",
      description: "Lunch meeting",
      amount: 45,
      vehicle: VEHICLES_MOCK[3]
    },
    {
      id: currentId++,
      vehicleId: "v5",
      startDate: new Date(2025, 5, 15, 13, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 15, 17, 0, 0).toISOString(),
      renterName: "Jessica K.",
      renterEmail: "jessica.k@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Ford F-150 - Jessica K.",
      description: "Afternoon haul",
      amount: 120,
      vehicle: VEHICLES_MOCK[4]
    },
    {
      id: currentId++,
      vehicleId: "v6",
      startDate: new Date(2025, 5, 15, 15, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 15, 18, 0, 0).toISOString(),
      renterName: "",
      renterEmail: "",
      status: "confirmed",
      eventType: "blocked",
      title: "Tesla Model 3 - Blocked",
      description: "Software update",
      amount: 0,
      vehicle: VEHICLES_MOCK[5]
    },
    {
      id: currentId++,
      vehicleId: "v8",
      startDate: new Date(2025, 5, 15, 16, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 15, 19, 0, 0).toISOString(),
      renterName: "Tom V.",
      renterEmail: "tom.v@email.com",
      status: "cancelled",
      eventType: "booking",
      title: "Accord - Tom V.",
      description: "Evening appointment (cancelled)",
      amount: 0,
      vehicle: VEHICLES_MOCK[7]
    },

    // EDGE CASE 5: Single day events scattered throughout
    {
      id: currentId++,
      vehicleId: "v2",
      startDate: new Date(2025, 5, 1, 6, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 1, 8, 0, 0).toISOString(),
      renterName: "Early Bird",
      renterEmail: "early@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Camry - Early Bird",
      description: "Early morning pickup",
      amount: 40,
      vehicle: VEHICLES_MOCK[1]
    },
    {
      id: currentId++,
      vehicleId: "v3",
      startDate: new Date(2025, 5, 1, 22, 0, 0).toISOString(),
      endDate: new Date(2025, 5, 1, 23, 59, 0).toISOString(),
      renterName: "Night Owl",
      renterEmail: "night@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Civic - Night Owl",
      description: "Late night pickup",
      amount: 35,
      vehicle: VEHICLES_MOCK[2]
    },

    // EDGE CASE 6: Events with exact 7-day spans (full week test)
    {
      id: currentId++,
      vehicleId: "v4",
      startDate: new Date(2025, 6, 6, 9, 0, 0).toISOString(),   // July 6 (Sunday)
      endDate: new Date(2025, 6, 12, 18, 0, 0).toISOString(),   // July 12 (Saturday) - exactly one week
      renterName: "Week Tester",
      renterEmail: "week@email.com",
      status: "confirmed",
      eventType: "booking",
      title: "Corolla - Week Tester",
      description: "Full week rental test",
      amount: 560,
      vehicle: VEHICLES_MOCK[3]
    }
  ]

  return [...bookings, ...juneTestBookings, ...julyTestBookings, ...edgeCaseTestBookings]
}

export function getVehicles(): IVehicle[] {
  return VEHICLES_MOCK
}

export function getBookings(): IBooking[] {
  return generateBookings()
} 