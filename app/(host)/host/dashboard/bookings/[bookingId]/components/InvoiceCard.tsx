import React from 'react'
import { CheckCircle } from 'lucide-react'
import { PriceBreakupDTO } from '@/lib/services/api/models/booking.models'

function formatCurrency(amountInCents: number) {
  return `$${(amountInCents / 100).toFixed(2)}`
}

interface InvoiceCardProps {
  priceBreakup: PriceBreakupDTO
  perDayRange?: number
  duration?: number
}

function InvoiceCard({ priceBreakup, perDayRange, duration }: InvoiceCardProps) {
  // Calculate base rate from total price if per day range and duration are available
  const baseRate = perDayRange && duration ? perDayRange * duration * 100 : null // Convert to cents
  
  // Calculate total fees
  const totalFees = (priceBreakup.platformFeeInCents || 0) + 
                   (priceBreakup.salesFeeInCents || 0) + 
                   (priceBreakup.minimumProtectionFeeInCents || 0)
  
  // Calculate net payout (total price minus fees)
  const netPayout = priceBreakup?.totalPriceInCents ?? 0 - totalFees

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Payout Summary Card */}
      <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center md:text-left">
            <div className="text-sm font-medium text-green-700 mb-1">💰 Your Payout</div>
            <div className="text-3xl font-bold text-green-800">
              {formatCurrency(netPayout)}
            </div>
          </div>
          <div className="text-center md:text-left">
            <div className="text-sm font-medium text-green-700 mb-1">📦 Status</div>
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              Pending
            </div>
          </div>
          <div className="text-center md:text-left">
            <div className="text-sm font-medium text-green-700 mb-1">🕒 Releases</div>
            <div className="text-sm font-semibold text-green-800">
              After trip completion
            </div>
          </div>
        </div>
      </div>

      {/* Earnings Breakdown */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Earnings Breakdown</h3>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {/* Base Rate (if available) */}
            {baseRate && (
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-700 flex items-center">
                  <span className="text-green-500 mr-2">+</span>
                  Base Rate
                  {duration && <span className="text-gray-500 ml-1">({duration} days)</span>}
                </span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(baseRate)}
                </span>
              </div>
            )}

            {/* Taxable Amount */}
            {priceBreakup?.taxableAmountInCents && (
              <div className="flex justify-between items-center py-2 border-t border-gray-200 pt-4">
                <span className="text-gray-700 font-medium flex items-center">
                  <span className="text-green-500 mr-2">+</span>
                  Taxes & Fees Collected
                </span>
                <span className="font-semibold text-green-600">
                  {formatCurrency(priceBreakup?.taxableAmountInCents)}
                </span>
              </div>
            )}

            {/* Platform Fees (Deductions) */}
            {priceBreakup?.platformFeeInCents  && (
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-700 flex items-center">
                  <span className="text-red-500 mr-2">−</span>
                  Platform Fee
                </span>
                <span className="font-semibold text-red-600">
                  {formatCurrency(priceBreakup.platformFeeInCents)}
                </span>
              </div>
            )}

            {priceBreakup?.salesFeeInCents  && (
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-700 flex items-center">
                  <span className="text-red-500 mr-2">−</span>
                  Sales Fee
                </span>
                <span className="font-semibold text-red-600">
                  {formatCurrency(priceBreakup.salesFeeInCents)}
                </span>
              </div>
            )}

            {priceBreakup?.minimumProtectionFeeInCents && (
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-700 flex items-center">
                  <span className="text-red-500 mr-2">−</span>
                  Minimum Protection Fee
                </span>
                <span className="font-semibold text-red-600">
                  {formatCurrency(priceBreakup.minimumProtectionFeeInCents)}
                </span>
              </div>
            )}

            {/* Final Payout */}
            <div className="border-t border-gray-300 mt-6 pt-4">
              <div className="flex justify-between items-center py-3 bg-green-50 px-4 rounded-lg">
                <span className="text-lg font-bold text-gray-900">Your Payout</span>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-xl font-bold text-green-600">
                    {formatCurrency(netPayout)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InvoiceCard 