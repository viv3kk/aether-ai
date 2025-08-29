import { NextRequest, NextResponse } from 'next/server'

/**
 * Mock data for VIN validation
 * In a real implementation, this would call an external API or database
 */
const MOCK_VEHICLE_DATA = {
  '1HGCM82633A123456': {
    make: 'Honda',
    model: 'Accord',
    year: 2003,
    trim: 'EX',
    engine: '2.4L I4',
    transmission: 'Automatic',
    color: 'Silver',
  },
  '5YJSA1E47MF123456': {
    make: 'Tesla',
    model: 'Model S',
    year: 2021,
    trim: 'Performance',
    engine: 'Electric',
    transmission: 'Automatic',
    color: 'Red',
  },
  'WVWZZZ1JZXW123456': {
    make: 'Volkswagen',
    model: 'Golf',
    year: 2019,
    trim: 'GTI',
    engine: '2.0L Turbo',
    transmission: 'Manual',
    color: 'Black',
  },
  // Add more mock data as needed
}

/**
 * API route for VIN validation
 * 
 * @param request The incoming request
 * @returns NextResponse with the validation result
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const vin = searchParams.get('vin')
    
    if (!vin) {
      return NextResponse.json(
        { error: 'VIN parameter is required' },
        { status: 400 }
      )
    }

    // Basic validation - VIN should be 17 characters
    if (vin.length !== 17) {
      return NextResponse.json(
        { error: 'VIN must be exactly 17 characters' },
        { status: 400 }
      )
    }
    
    // In a real app, we would call an external API or service to validate the VIN
    // For this example, we'll use mock data for a few VINs and simulate a "not found" for others
    
    // Simulate a delay to mimic an API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Check if we have mock data for this VIN
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const vehicleData = (MOCK_VEHICLE_DATA as any)[vin]
    
    if (vehicleData) {
      return NextResponse.json({
        valid: true,
        vehicleData
      })
    }
    
    // For demonstration purposes, accept any valid format VIN
    // In a real implementation, we would use proper VIN validation logic
    const validVinRegex = /^[A-HJ-NPR-Z0-9]{17}$/
    const isValidFormat = validVinRegex.test(vin)
    
    if (!isValidFormat) {
      return NextResponse.json(
        { 
          valid: false,
          error: 'Invalid VIN format' 
        },
        { status: 400 }
      )
    }
    
    // If the VIN format is valid but not in our mock database, return a generic response
    return NextResponse.json({
      valid: true,
      vehicleData: null,
      message: 'Vehicle information not found for this VIN. You will need to enter details manually.'
    })
    
  } catch (error) {
    console.error('Error validating VIN:', error)
    return NextResponse.json(
      { error: 'Failed to validate VIN' },
      { status: 500 }
    )
  }
} 