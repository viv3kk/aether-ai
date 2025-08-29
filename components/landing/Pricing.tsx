'use client'

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Check, Crown, Star } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const PricingPlan: React.FC<{
  title: string;
  price: number;
  annual: boolean;
  features: string[];
  icon?: React.ReactNode;
  highlighted?: boolean;
  annualDiscount?: number;
  headline?: string;
  bestFor?: string;
  customPricing?: boolean;
}> = ({
  title,
  price,
  annual,
  features,
  icon,
  highlighted = false,
  annualDiscount = 20,
  headline = "",
  bestFor = "",
  customPricing = false
}) => {
  const monthlyPrice = price;
  const annualPrice = Math.round(price * (1 - annualDiscount / 100));
  const displayPrice = annual ? annualPrice : monthlyPrice;
  const annualSavings = (price - annualPrice) * 12;
  const totalAnnual = annualPrice * 12;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Card className={`w-full h-full transition-all duration-500 ${highlighted ? 'border-blue-400 shadow-lg shadow-blue-400/10 scale-[1.02] -translate-y-2 z-10' : 'border-gray-200'} ${isHovered ? 'transform -translate-y-1 shadow-xl' : 'hover:shadow-lg'} ${highlighted ? 'shimmer' : ''}`} 
      onMouseEnter={() => setIsHovered(true)} 
      onMouseLeave={() => setIsHovered(false)}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center mb-1">
          <CardTitle className="text-2xl font-semibold">{title}</CardTitle>
          {icon && <div>{icon}</div>}
        </div>
        
        {bestFor && (
          <div className="text-sm text-gray-600 mb-1">
            Best for: {bestFor}
          </div>
        )}
        
        {headline && (
          <CardDescription className="text-sm italic">
            "{headline}" 
          </CardDescription>
        )}
      </CardHeader>
      
      <CardContent className="pt-4">
        <div className="mb-6">
          {!customPricing ? (
            <>
              <span className="text-4xl font-bold">${displayPrice}</span>
              <span className="text-gray-500">/month</span>
              
              {annual && <div className="text-sm mt-2">
                <span className="text-green-600 font-medium">${totalAnnual}/year</span>
                <span className="text-gray-500 ml-2">(Save ${annualSavings})</span>
              </div>}
              
              {!annual && <div className="text-sm mt-2 text-gray-500">
                <span className="line-through">${annualPrice}/mo</span> with annual billing
              </div>}
            </>
          ) : (
            <span className="text-2xl font-semibold">Custom Pricing</span>
          )}
        </div>
        
        <div className="mb-6">
          <ul className="space-y-3">
            {features.slice(0, 5).map((feature, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check className={`h-5 w-5 mt-0.5 ${highlighted ? 'text-blue-500' : 'text-aether-cyan'} flex-shrink-0 ${isHovered ? 'animate-pulse' : ''}`} />
                <span className="text-gray-700 text-sm">{feature}</span>
              </li>
            ))}
            {features.length > 5 && (
              <li className="text-sm text-blue-500 hover:text-blue-700 cursor-pointer mt-2">
                +{features.length - 5} more features
              </li>
            )}
          </ul>
        </div>
      </CardContent>
      
      <CardFooter className="flex-col pt-4">
        <Button className={`w-full ${customPricing ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white' : highlighted ? 'bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 hover:shadow-lg hover:shadow-blue-400/20 text-white' : 'bg-aether-blue hover:bg-aether-blue/90'}`}>
          {customPricing ? 'Schedule a Call' : 'Get Started'}
        </Button>

        {highlighted && <div className="mt-4 text-center">
          <Badge variant="outline" className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Most Popular</Badge>
        </div>}
      </CardFooter>
    </Card>
  );
};

const Pricing: React.FC = () => {
  const [annual, setAnnual] = useState(true);

  const basicFeatures = [
    "Host dashboard + renter dashboard",
    "Reservation management + calendar",
    "Document upload (license + insurance)",
    "Quote + invoice system",
    "Tax auto-calculation by ZIP/state",
    "Custom rental templates",
    "Stripe integration for payouts"
  ];
  
  const standardFeatures = [
    "Everything in Basic, plus:",
    "Guest risk scoring & fraud detection",
    "Co-host manager with roles",
    "Telematics integration",
    "Background check integration",
    "Smart reply + AI-powered messaging",
    "Priority support"
  ];

  const premiumFeatures = [
    "Everything in Standard, plus:",
    "Real-time GPS + health tracking",
    "AI pricing engine optimization",
    "Custom branded domain",
    "Remove all AetherAI branding",
    "Dedicated onboarding rep",
    "Priority phone support"
  ];

  const enterpriseFeatures = [
    "Everything in Premium, plus:",
    "Custom integrations",
    "Fully headless API access",
    "Embedded dashboards",
    "Team SSO",
    "SLA guarantees"
  ];

  return (
    <section id="pricing" className="py-20 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Choose the plan that fits your fleet size and business needs
          </p>
          
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-sm ${!annual ? 'font-semibold' : 'text-gray-500'}`}>Monthly</span>
            <button
              onClick={() => setAnnual(!annual)}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-aether-purple focus:ring-offset-2 ${
                annual ? 'bg-aether-purple' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 top-0.5 ${
                  annual ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
            <span className={`text-sm ${annual ? 'font-semibold' : 'text-gray-500'}`}>Annual</span>
            <Badge variant="outline" className="ml-2 bg-green-100 text-green-800">Save 20%</Badge>
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <PricingPlan
            title="Basic"
            price={49}
            annual={annual}
            features={basicFeatures}
            bestFor="1-3 vehicles"
            headline="Perfect for getting started"
          />
          
          <PricingPlan
            title="Standard"
            price={99}
            annual={annual}
            features={standardFeatures}
            highlighted={true}
            bestFor="4-15 vehicles"
            headline="Most popular choice"
            icon={<Star className="h-6 w-6 text-blue-500" />}
          />
          
          <PricingPlan
            title="Premium"
            price={199}
            annual={annual}
            features={premiumFeatures}
            bestFor="16-50 vehicles"
            headline="Advanced features & branding"
            icon={<Crown className="h-6 w-6 text-purple-500" />}
          />
          
          <PricingPlan
            title="Enterprise"
            price={0}
            annual={annual}
            features={enterpriseFeatures}
            customPricing={true}
            bestFor="50+ vehicles"
            headline="Custom solutions for large fleets"
          />
        </div>
      </div>
    </section>
  );
};

export default Pricing; 