'use client'

import React, { useState, useEffect } from 'react'
import { Calendar, Zap, DollarSign, Shield, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent,  CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface FeatureCardProps {
  icon: React.ElementType
  title: string
  description: string
  color: string
  detailText?: string
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon: Icon,
  title,
  description,
  color,
  detailText
}) => {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <Card 
      className={cn(
        "bg-white backdrop-blur-lg border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-500 h-full hover-lift",
        "transform transition-transform duration-300 hover:-translate-y-1"
      )}
      onMouseEnter={() => setIsHovered(true)} 
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardHeader>
        <div className={`${color} rounded-full w-12 h-12 flex items-center justify-center mb-3 transition-all duration-500 ${isHovered ? 'scale-110' : ''}`}>
          <Icon className={`h-6 w-6 ${isHovered ? 'animate-pulse' : ''}`} />
        </div>
        <CardTitle className="text-xl font-semibold transition-all duration-300">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600">
          {description}
        </p>
        <div className={`mt-4 overflow-hidden transition-all duration-300 ${isHovered ? 'max-h-16 opacity-100' : 'max-h-0 opacity-0'}`}>
          <p className="text-sm text-aether-purple font-medium flex items-center">
            {detailText || "See it in action"} 
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

const Features: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'features' | 'comparison'>('features')
  const [isScrolled, setIsScrolled] = useState(false) // eslint-disable-line @typescript-eslint/no-unused-vars

  // Handle scroll-based animations
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY
      const triggerHeight = window.innerHeight * 0.2
      if (scrollPosition > triggerHeight) {
        setIsScrolled(true)
      }
    }
    window.addEventListener('scroll', handleScroll)
    handleScroll() // Check on initial load

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-white to-gray-50" id="features">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14 reveal-up">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">
            The AetherAI Edge: Tools Built for Modern Rental Operators
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
            Engineered by rental professionals who understand the unique challenges 
            of managing a vehicle fleet business.
          </p>

          {/* Tab navigation */}
          <div className="flex justify-center mt-8 space-x-4">
            <Button 
              variant={activeTab === 'features' ? "default" : "outline"} 
              onClick={() => setActiveTab('features')} 
              className={activeTab === 'features' ? "bg-aether-purple hover:bg-aether-purple/90 text-white" : ""}
            >
              Key Benefits
            </Button>
            <Button 
              variant={activeTab === 'comparison' ? "default" : "outline"} 
              onClick={() => setActiveTab('comparison')} 
              className={activeTab === 'comparison' ? "bg-aether-purple hover:bg-aether-purple/90 text-white" : ""}
            >
              AetherAI vs Marketplaces
            </Button>
          </div>
        </div>
        
        {/* Features Tab */}
        {activeTab === 'features' && (
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 fade-in-animation animate-on-scroll">
            <FeatureCard 
              icon={Shield} 
              title="Instant Renter Screening" 
              description="Auto-approve or deny renters in seconds — powered by real-time insurance verification and comprehensive fraud detection." 
              color="bg-aether-purple/10 text-aether-purple" 
              detailText="Learn how it works" 
            />
            
            <FeatureCard 
              icon={Calendar} 
              title="Auto Scheduling & Smart Blocking" 
              description="No more double bookings or missed pickups. AetherAI syncs all your trips across platforms and even sends calendar reminders." 
              color="bg-aether-magenta/10 text-aether-magenta" 
              detailText="See how conflicts are prevented" 
            />
            
            <FeatureCard 
              icon={Zap} 
              title="100% Booking Automation" 
              description="Send quotes, sign contracts, collect payments, and verify docs — all running automatically while you focus on growth." 
              color="bg-aether-cyan/10 text-aether-cyan" 
              detailText="Explore automation workflows" 
            />
            
            <FeatureCard 
              icon={DollarSign} 
              title="Price Optimization (AI-Powered)" 
              description="Your pricing adjusts live to match market trends, demand levels, and competition—keeping your fleet competitive and profitable." 
              color="bg-aether-blue/10 text-aether-blue" 
              detailText="View demo of dynamic pricing" 
            />
          </div>
        )}

        {/* Comparison Tab */}
        {activeTab === 'comparison' && (
          <div className="bg-white rounded-xl shadow-lg p-2 md:p-6 fade-in-animation">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3 px-4 text-left text-lg font-semibold text-gray-900">Feature</th>
                    <th scope="col" className="py-3 px-4 text-center text-lg font-semibold text-aether-purple">AetherAI</th>
                    <th scope="col" className="py-3 px-4 text-center text-lg font-semibold text-gray-500">Typical Marketplace</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 text-sm md:text-base font-medium text-gray-900">Keep 100% of your earnings</td>
                    <td className="py-4 px-4 text-center">
                      <Check className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <X className="w-6 h-6 text-red-500" />
                        <span className="text-xs text-gray-500 mt-1">Takes 20-40% cut</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 text-sm md:text-base font-medium text-gray-900">Custom booking website</td>
                    <td className="py-4 px-4 text-center">
                      <Check className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                    <td className="py-4 px-4 text-center">
                      <X className="w-6 h-6 text-red-500 mx-auto" />
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 text-sm md:text-base font-medium text-gray-900">Guest Screening</td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <Check className="w-6 h-6 text-green-500" />
                        <span className="text-xs text-aether-purple font-medium mt-1">AI-Powered + Host-Controlled</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <Check className="w-6 h-6 text-orange-500" />
                        <span className="text-xs text-gray-500 mt-1">Limited & Opaque</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 text-sm md:text-base font-medium text-gray-900">Add-Ons & Custom Pricing</td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <Check className="w-6 h-6 text-green-500" />
                        <span className="text-xs text-aether-purple font-medium mt-1">Fully Flexible</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <Check className="w-6 h-6 text-orange-500" />
                        <span className="text-xs text-gray-500 mt-1">Limited options</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 text-sm md:text-base font-medium text-gray-900">Branding & Domain</td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <Check className="w-6 h-6 text-green-500" />
                        <span className="text-xs text-aether-purple font-medium mt-1">Your branded domain</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <X className="w-6 h-6 text-red-500" />
                        <span className="text-xs text-gray-500 mt-1">Their logo & brand</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 text-sm md:text-base font-medium text-gray-900">Direct Customer Relationship</td>
                    <td className="py-4 px-4 text-center">
                      <Check className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                    <td className="py-4 px-4 text-center">
                      <X className="w-6 h-6 text-red-500 mx-auto" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* Comparison with marketplace - now shown as a tab */}
        {activeTab === 'features' && (
          <div className="mt-20 bg-white/80 backdrop-blur-lg rounded-2xl p-8 hover:shadow-lg transition-all duration-300 reveal-up border border-gray-100">
            <h3 className="text-2xl font-bold mb-6 text-center">Why More Hosts Are Switching to AetherAI</h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="border-r border-gray-200 pr-8">
                <h4 className="text-xl font-semibold mb-4 text-aether-purple">With AetherAI</h4>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <span className="bg-green-100 text-green-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <span>Keep 100% of your earnings with no commission fees</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-green-100 text-green-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <span>Set custom pricing rules and flexible policies</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-green-100 text-green-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <span>Custom branded booking site with your domain</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-green-100 text-green-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <span>Own the customer relationship and contact info</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-green-100 text-green-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <span>Advanced fleet analytics and performance metrics</span>
                  </li>
                </ul>
              </div>
              
              <div className="pl-4">
                <h4 className="text-xl font-semibold mb-4 text-gray-500">With Marketplaces</h4>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <span className="bg-red-100 text-red-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <X className="w-4 h-4" />
                    </span>
                    <span>Pay 25-40% commission fees on every booking</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-red-100 text-red-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <X className="w-4 h-4" />
                    </span>
                    <span>Limited control over pricing and forced discounts</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-red-100 text-red-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <X className="w-4 h-4" />
                    </span>
                    <span>No branding control - you&apos;re just another listing</span> 
                  </li>
                  <li className="flex items-start">
                    <span className="bg-red-100 text-red-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <X className="w-4 h-4" />
                    </span>
                    <span>Customer belongs to the marketplace - no direct access</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-red-100 text-red-600 rounded-full p-1 mr-3 flex-shrink-0">
                      <X className="w-4 h-4" />
                    </span>
                    <span>Limited access to booking data and performance insights</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Founder Quote Section - Enhanced for better visibility */}
        <div className="mt-16 text-center reveal-up">
          <div className="bg-[#F8F2FF] rounded-xl p-8 mx-auto max-w-3xl border border-aether-purple/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="mb-4">
              <span className="text-4xl text-aether-purple">"</span>
            </div>
            <p className="text-xl italic text-gray-800 mb-6 font-medium">
              We built AetherAI after running our own rental business and realizing no software gave rental operators full control over their business. This platform changes that.
            </p>
            <div className="flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-aether-purple to-aether-magenta mr-3"></div>
              <div className="text-left">
                <p className="font-bold text-gray-900">Ahmed Syed</p>
                <p className="text-sm text-gray-600">Founder, AetherAI</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Features 