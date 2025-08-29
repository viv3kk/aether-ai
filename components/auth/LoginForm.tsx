'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/hooks'

/**
 * Login form component for OTP authentication
 * Handles both phone number input and OTP verification
 */
export function LoginForm() {
  // Form state
  const [phoneNumber, setPhoneNumber] = useState('')
  const [otp, setOtp] = useState('')
  const [phoneSubmitted, setPhoneSubmitted] = useState(false)
  const [otpRequestId, setOtpRequestId] = useState<string | null>(null)
  
  // Get authentication methods from our custom hook
  const {
    sendOtp,
    verifyOtp,
    isLoading,
    error
  } = useAuth()
  
  // Handle phone number submission
  const handleSubmitPhone = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const requestId = await sendOtp(phoneNumber)
      setOtpRequestId(requestId)
      setPhoneSubmitted(true)
    } catch (error) {
      console.error('Error sending OTP:', error)
    }
  }
  
  // Handle OTP verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!otpRequestId) {
      console.error('No OTP request ID available')
      return
    }
    
    try {
      await verifyOtp(otpRequestId, otp)
    } catch (error) {
      console.error('Error verifying OTP:', error)
    }
  }
  
  // Show OTP input after phone is submitted
  if (phoneSubmitted) {
    return (
      <div className="w-full max-w-md mx-auto">
        <form onSubmit={handleVerifyOtp} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
          <h2 className="text-2xl font-bold mb-6">Verify OTP</h2>
          
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="otp">
              Enter OTP
            </label>
            <input
              id="otp"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="Enter the 6-digit code"
              required
            />
          </div>
          
          {error && (
            <div className="mb-4 text-red-500 text-sm">{error.toString()}</div>
          )}
          
          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:bg-blue-300"
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
            
            <button
              type="button"
              onClick={() => {
                setPhoneNumber('')
                setPhoneSubmitted(false)
                setOtpRequestId(null)
              }}
              className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800"
            >
              Back
            </button>
          </div>
        </form>
      </div>
    )
  }
  
  // Show phone input form first
  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmitPhone} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
        <h2 className="text-2xl font-bold mb-6">Login with Mobile</h2>
        
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone">
            Mobile Number
          </label>
          <input
            id="phone"
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Enter your mobile number"
            required
          />
        </div>
        
        {error && (
          <div className="mb-4 text-red-500 text-sm">{error.toString()}</div>
        )}
        
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:bg-blue-300"
          >
            {isLoading ? 'Sending...' : 'Send OTP'}
          </button>
        </div>
      </form>
    </div>
  )
} 