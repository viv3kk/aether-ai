import type { TEventColor, TBookingStatus, TEventType } from '../types'
import type { IEvent, IUser, IVehicle } from '../types/interfaces'

// ================================== //

export const USERS_MOCK: IUser[] = [
  {
    id: 'dd503cf9-6c38-43cf-94cc-0d4032e2f77a',
    name: 'Leonardo Ramos',
    picturePath: null,
  },
  {
    id: 'f3b035ac-49f7-4e92-a715-35680bf63175',
    name: 'Michael Doe',
    picturePath: null,
  },
  {
    id: '3e36ea6e-78f3-40dd-ab8c-a6c737c3c422',
    name: 'Alice Johnson',
    picturePath: null,
  },
  {
    id: 'a7aff6bd-a50a-4d6a-ab57-76f76bb27cf5',
    name: 'Robert Smith',
    picturePath: null,
  },
]

export const VEHICLES_MOCK: IVehicle[] = [
  {
    id: 'v1',
    name: 'RAV4',
    make: 'Toyota',
    model: 'RAV4',
    year: 2023,
    licensePlate: 'ABC123',
    color: 'Blue',
    location: 'Downtown'
  },
  {
    id: 'v2', 
    name: 'Camry',
    make: 'Toyota',
    model: 'Camry',
    year: 2022,
    licensePlate: 'DEF456',
    color: 'White',
    location: 'Airport'
  },
  {
    id: 'v3',
    name: 'Civic',
    make: 'Honda', 
    model: 'Civic',
    year: 2023,
    licensePlate: 'GHI789',
    color: 'Red',
    location: 'Downtown'
  },
  {
    id: 'v4',
    name: 'Corolla',
    make: 'Toyota',
    model: 'Corolla', 
    year: 2022,
    licensePlate: 'JKL012',
    color: 'Silver',
    location: 'Airport'
  },
  {
    id: 'v5',
    name: 'Ford F-150',
    make: 'Ford',
    model: 'F-150',
    year: 2023,
    licensePlate: 'MNO345',
    color: 'Black',
    location: 'Downtown'
  },
  {
    id: 'v6',
    name: 'Tesla Model 3',
    make: 'Tesla',
    model: 'Model 3',
    year: 2024,
    licensePlate: 'TESLA1',
    color: 'Red',
    location: 'Downtown'
  },
]

const STATUSES: TBookingStatus[] = ['pending', 'confirmed', 'cancelled', 'completed']
const EVENT_TYPES: TEventType[] = ['booking', 'maintenance', 'blocked']

const RENTER_NAMES = [
  'John D.',
  'Alice B.', 
  'Michael S.',
  'Sarah W.',
  'David L.',
  'Emma T.',
  'James R.',
  'Lisa M.',
  'Robert K.',
  'Jennifer H.',
  'Mark C.',
  'Anna F.',
  'Peter G.',
  'Kate N.',
  'Tom V.',
  'Sofia Z.',
  'Chris P.',
  'Maya L.',
  'Alex R.',
  'Jessica K.'
]

// Vehicle rental event generator
const mockGenerator = (numberOfEvents: number): IEvent[] => {
  const result: IEvent[] = [
    // Special event - Theatre Play (multi-day like in big-calendar)
    {
      id: 1204,
      startDate: new Date('2025-06-01T09:00:00').toISOString(),
      endDate: new Date('2025-06-07T18:00:00').toISOString(),
      title: 'BMW X5',
      color: 'purple',
      description: 'Long-term rental for theatre production',
      user: USERS_MOCK[0],
      vehicleId: 'v1',
      vehicle: VEHICLES_MOCK[0],
      renterName: 'Theatre Company',
      renterEmail: 'booking@theatre.com',
      status: 'confirmed',
      eventType: 'booking',
      amount: 850,
    },
  ]

  let currentId = 1

  // Date range: current month and next 2 months
  const now = new Date()
  const startRange = new Date(now.getFullYear(), now.getMonth(), 1)
  const endRange = new Date(now.getFullYear(), now.getMonth() + 3, 0)

  // Create a current event if not conflicting
  if (now.getDate() !== 1) {
    const currentEvent = {
      id: currentId++,
      startDate: new Date(now.getTime() - 30 * 60000).toISOString(),
      endDate: new Date(now.getTime() + 120 * 60000).toISOString(),
      title: `${VEHICLES_MOCK[0].name} - Current Rental`,
      color: 'green' as TEventColor,
      description: 'Currently ongoing rental',
      user: USERS_MOCK[Math.floor(Math.random() * USERS_MOCK.length)],
      vehicleId: VEHICLES_MOCK[0].id,
      vehicle: VEHICLES_MOCK[0],
      renterName: RENTER_NAMES[0],
      renterEmail: 'current@email.com',
      status: 'confirmed' as TBookingStatus,
      eventType: 'booking' as TEventType,
      amount: 120,
    }
    result.push(currentEvent)
  }

  // Generate the remaining events
  let i = 0
  let attempts = 0
  const maxAttempts = numberOfEvents * 3

  while (i < numberOfEvents - 1 && attempts < maxAttempts) {
    attempts++

    // 20% chance of multi-day event
    const isMultiDay = Math.random() < 0.2
    const vehicle = VEHICLES_MOCK[Math.floor(Math.random() * VEHICLES_MOCK.length)]
    const eventType = EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)]
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)]
    const renterName = RENTER_NAMES[Math.floor(Math.random() * RENTER_NAMES.length)]

    const startDate = new Date(startRange.getTime() + Math.random() * (endRange.getTime() - startRange.getTime()))

    // Skip if conflicts with special event
    if (startDate.getMonth() === 5 && startDate.getDate() >= 1 && startDate.getDate() <= 7) {
      continue
    }

    // Set business hours (8 AM to 6 PM)
    startDate.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 4) * 15, 0, 0)

    const endDate = new Date(startDate)

    if (isMultiDay) {
      // Multi-day: 1-5 days
      const additionalDays = Math.floor(Math.random() * 5) + 1
      endDate.setDate(startDate.getDate() + additionalDays)
      endDate.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 4) * 15, 0, 0)
    } else {
      // Single day: 1-8 hours
      const durationHours = Math.floor(Math.random() * 8) + 1
      endDate.setTime(endDate.getTime() + durationHours * 60 * 60 * 1000)
    }

    let title = ''
    let color: TEventColor = 'blue'
    let amount = 0

    switch (eventType) {
      case 'booking':
        title = `${vehicle.name} - ${renterName}`
        color = status === 'confirmed' ? 'green' : status === 'pending' ? 'yellow' : status === 'cancelled' ? 'gray' : 'blue'
        amount = Math.floor(Math.random() * 500) + 50
        break
      case 'maintenance':
        title = `${vehicle.name} - Maintenance`
        color = 'purple'
        amount = 0
        break
      case 'blocked':
        title = `${vehicle.name} - Blocked`
        color = 'red'
        amount = 0
        break
    }

    result.push({
      id: currentId++,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      title,
      color,
      description: `${eventType === 'booking' ? 'Rental' : eventType} for ${vehicle.make} ${vehicle.model}`,
      user: USERS_MOCK[Math.floor(Math.random() * USERS_MOCK.length)],
      vehicleId: vehicle.id,
      vehicle,
      renterName: eventType === 'booking' ? renterName : '',
      renterEmail: eventType === 'booking' ? `${renterName.toLowerCase().replace(' ', '.')}@email.com` : '',
      status,
      eventType,
      amount,
    })

    i++
  }

  return result
}

export const CALENDAR_EVENTS_MOCK: IEvent[] = mockGenerator(60) 