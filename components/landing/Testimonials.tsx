'use client'

import React from 'react';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Building, Car, Users, BarChart3 } from 'lucide-react';

const Testimonials: React.FC = () => {
  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold mb-10 text-center">
          Trusted by rental operators across the U.S.
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* Testimonial 1 */}
          <div className="bg-gray-50 p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center mb-4">
              <Avatar className="h-12 w-12 mr-4">
                <AvatarFallback>MJ</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold">Michael J.</h4>
                <p className="text-sm text-gray-500">Fleet of 15 cars</p>
              </div>
            </div>
            <p className="text-gray-600 italic">
              "Switching to AetherAI saved me over $30,000 in marketplace fees last year. 
              The direct booking system is seamless."
            </p>
          </div>
          
          {/* Testimonial 2 */}
          <div className="bg-gray-50 p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center mb-4">
              <Avatar className="h-12 w-12 mr-4">
                <AvatarFallback>SL</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold">Sarah L.</h4>
                <p className="text-sm text-gray-500">Fleet of 8 cars</p>
              </div>
            </div>
            <p className="text-gray-600 italic">
              "The guest screening tool has helped me avoid problematic renters and the 
              analytics dashboard gives me insights I never had before."
            </p>
          </div>
          
          {/* Testimonial 3 */}
          <div className="bg-gray-50 p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center mb-4">
              <Avatar className="h-12 w-12 mr-4">
                <AvatarFallback>DR</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold">David R.</h4>
                <p className="text-sm text-gray-500">Fleet of 25+ cars</p>
              </div>
            </div>
            <p className="text-gray-600 italic">
              "We've grown our fleet by 40% since switching to AetherAI. The automated 
              messaging and custom domain have transformed our business."
            </p>
          </div>
        </div>
        
        {/* Stats banner instead of placeholder logos */}
        <div className="mt-12 pt-8 border-t border-gray-100 reveal-up">
          <p className="text-center text-gray-600 mb-8 text-sm font-medium tracking-wider">PERFORMANCE SNAPSHOT</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center p-4 text-center hover:transform hover:scale-105 transition-all duration-300">
              <div className="bg-aether-purple/10 p-3 rounded-full mb-3">
                <Car className="h-6 w-6 text-aether-purple" />
              </div>
              <p className="text-2xl font-bold text-gray-800">14,000+</p>
              <p className="text-sm text-gray-500">Bookings Managed</p>
            </div>
            
            <div className="flex flex-col items-center p-4 text-center hover:transform hover:scale-105 transition-all duration-300">
              <div className="bg-aether-magenta/10 p-3 rounded-full mb-3">
                <Building className="h-6 w-6 text-aether-magenta" />
              </div>
              <p className="text-2xl font-bold text-gray-800">350+</p>
              <p className="text-sm text-gray-500">Operators Onboarded</p>
            </div>
            
            <div className="flex flex-col items-center p-4 text-center hover:transform hover:scale-105 transition-all duration-300">
              <div className="bg-aether-cyan/10 p-3 rounded-full mb-3">
                <Users className="h-6 w-6 text-aether-cyan" />
              </div>
              <p className="text-2xl font-bold text-gray-800">95%</p>
              <p className="text-sm text-gray-500">Support Satisfaction</p>
            </div>
            
            <div className="flex flex-col items-center p-4 text-center hover:transform hover:scale-105 transition-all duration-300">
              <div className="bg-aether-blue/10 p-3 rounded-full mb-3">
                <BarChart3 className="h-6 w-6 text-aether-blue" />
              </div>
              <p className="text-2xl font-bold text-gray-800">$1.3M+</p>
              <p className="text-sm text-gray-500">Revenue Processed</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials; 