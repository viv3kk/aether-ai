import { NextRequest, NextResponse } from 'next/server'
import { OnboardingStep } from '@/lib/types/onboarding'

/**
 * API route for saving onboarding progress
 * 
 * @param request The incoming request
 * @returns NextResponse with the save result
 */
export async function POST(request: NextRequest) {
  try {
    // Get data from request body
    const body = await request.json()
    const { step, data } = body

    // Validate input
    if (!step || !Object.values(OnboardingStep).includes(step)) {
      return NextResponse.json(
        { error: 'Invalid step provided' },
        { status: 400 }
      )
    }

    if (!data) {
      return NextResponse.json(
        { error: 'No data provided' },
        { status: 400 }
      )
    }

    // In a real app, we would save this to a database
    // For now, we'll just mock a successful response
    // TODO: Add actual database integration

    console.log(`Saving progress for step ${step}:`, data)

    // Return success response
    return NextResponse.json({ 
      success: true,
      message: `Progress saved for step: ${step}`,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error saving onboarding progress:', error)
    return NextResponse.json(
      { error: 'Failed to save progress' },
      { status: 500 }
    )
  }
} 