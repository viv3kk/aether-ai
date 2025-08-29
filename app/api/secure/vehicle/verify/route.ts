import { NextRequest, NextResponse } from 'next/server'

/**
 * Mock data for VIN validation
 * This format matches the actual API responses
 */
const MOCK_VEHICLE_DATA = {
  '1HGCM82633A123456': {
    make: 'HONDA',
    model: 'Accord',
    modelYear: '2003',
    trim: '',
    bodyType: 'Sedan'
  },
  '5YJSA1E47MF123456': {
    make: 'TESLA',
    model: 'Model S',
    modelYear: '2021',
    trim: '',
    bodyType: 'Sedan'
  },
  'WVWZZZ1JZXW123456': {
    make: 'VOLKSWAGEN',
    model: 'Golf',
    modelYear: '2019',
    trim: '',
    bodyType: 'Hatchback'
  },
  '4T1M11AK2LU500609': {
    make: 'TOYOTA',
    model: 'Camry',
    modelYear: '2020',
    trim: '',
    bodyType: 'Sedan/Saloon'
  }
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
    const id = searchParams.get('id')
    const type = searchParams.get('type')
    
    // Log the incoming request for debugging
    console.log('VIN Validation request:', { id, type })
    
    // Validate parameters
    if (!id || !type || type !== 'VIN') {
      return NextResponse.json(
        { 
          valid: false,
          message: 'Invalid request parameters',
        },
        { status: 400 }
      )
    }

    // Basic validation - VIN should be 17 characters
    if (id.length !== 17) {
      return NextResponse.json({
        valid: false,
        message: 'VIN must be exactly 17 characters',
      })
    }
    
    // Simulate a delay to mimic an API call
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Check if we have mock data for this VIN
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const vehicleData = (MOCK_VEHICLE_DATA as any)[id]
    
    if (vehicleData) {
      // Return in the format that matches the actual API
      const response = {
        valid: true,
        vehicleData: {
          ...vehicleData
        }
      }
      console.log('VIN validation response:', response)
      return NextResponse.json(response)
    }
    
    // For demonstration purposes, accept any valid format VIN
    const validVinRegex = /^[A-HJ-NPR-Z0-9]{17}$/
    const isValidFormat = validVinRegex.test(id)
    
    if (!isValidFormat) {
      return NextResponse.json({
        valid: false,
        message: 'Invalid VIN format',
      })
    }
    
    // If the VIN format is valid but not in our mock database, return a generic response
    // that matches the API format
    const genericResponse = {
      valid: true,
      vehicleData: {
        make: 'UNKNOWN',
        model: 'Unknown',
        modelYear: 'Unknown',
        trim: '',
        bodyType: 'Unknown'
      },
      message: 'Vehicle information not found for this VIN. Basic validation passed.',
    }
    
    console.log('Generic VIN validation response:', genericResponse)
    return NextResponse.json(genericResponse)
    
  } catch (error) {
    console.error('Error validating VIN:', error)
    return NextResponse.json({
      valid: false,
      message: 'Failed to validate VIN',
    }, { status: 500 })
  }
} 