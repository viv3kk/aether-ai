'use client'

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Play, Calendar, BarChart3, Settings, ChevronRight } from "lucide-react";
import Link from 'next/link';

const DemoSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [isInView, setIsInView] = useState(false);
  
  const tabs = [{
    name: 'Dashboard',
    icon: BarChart3,
    description: 'Get a complete overview of your fleet status, earnings, and upcoming reservations with our intuitive, data-rich dashboard.',
    imageSrc: 'https://placehold.co/600x400/212085/FFF?text=Dashboard+Preview'
  }, {
    name: 'Bookings',
    icon: Calendar,
    description: 'Manage all your bookings in one place with an intuitive calendar interface that makes scheduling a breeze.',
    imageSrc: 'https://placehold.co/600x400/330033/FFF?text=Bookings+Preview'
  }, {
    name: 'Analytics',
    icon: BarChart3,
    description: 'Track your business performance with detailed analytics and reporting tools to optimize your fleet utilization.',
    imageSrc: 'https://placehold.co/600x400/004060/FFF?text=Analytics+Preview'
  }, {
    name: 'Settings',
    icon: Settings,
    description: 'Customize your platform with your own branding, pricing rules, and policies to match your business needs.',
    imageSrc: 'https://placehold.co/600x400/004444/FFF?text=Settings+Preview'
  }];
  

  // Observer to trigger animation when section is in view
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        observer.disconnect();
      }
    }, {
      threshold: 0.1
    });
    const section = document.getElementById('demo-section');
    if (section) observer.observe(section);
    return () => {
      if (section) observer.unobserve(section);
    };
  }, []);

  // Auto-rotate demo tabs
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTab(prev => (prev + 1) % tabs.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [tabs.length]);
  
  return (
    <section id="demo-section" className="py-20 px-4 bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className={`grid md:grid-cols-2 gap-12 items-center ${isInView ? 'animate-fade-in' : 'opacity-0'}`}>
          {/* Left Column - Demo Preview */}
          <div className="relative">
            <div className="relative bg-gradient-to-br from-aether-purple/10 to-aether-cyan/10 p-1 rounded-2xl">
              <div className="bg-white rounded-xl overflow-hidden shadow-xl">
                {/* Tabs Navigation */}
                <div className="flex border-b">
                  {tabs.map((tab, index) => {
                  const Icon = tab.icon;
                  return <button key={index} className={`flex-1 py-3 px-4 flex items-center justify-center text-sm transition-all ${activeTab === index ? 'text-aether-purple border-b-2 border-aether-purple font-medium' : 'text-gray-500 hover:text-aether-purple/70'}`} onClick={() => setActiveTab(index)}>
                        <Icon className="mr-2 h-4 w-4" />
                        {tab.name}
                      </button>;
                })}
                </div>
                
                {/* Tab Content */}
                <div className="relative h-[300px] md:h-[400px] overflow-hidden">
                  {tabs.map((tab, index) => <div key={index} className={`absolute inset-0 transition-all duration-500 ${activeTab === index ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'}`}>
                      <img src={tab.imageSrc} alt={`${tab.name} preview`} className="w-full h-full object-cover" />

                      {/* Interactive overlay elements */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent flex items-end">
                        <div className="p-4 text-white">
                          <h4 className="text-lg font-medium">{tab.name} Module</h4>
                          <p className="text-sm opacity-80">Click to explore the features</p>
                        </div>
                      </div>

                      {/* Floating UI elements that simulate a real dashboard */}
                      {activeTab === 0 && <>
                          <div className="absolute top-4 right-4 bg-white/90 rounded-lg shadow-lg p-3 w-40 animate-fade-in" style={{
                      animationDelay: '0.3s'
                    }}>
                            <div className="h-2 w-20 bg-green-200 rounded-full mb-2"></div>
                            <div className="h-8 w-full bg-green-100 rounded-md flex items-center justify-center">
                              <span className="text-green-700 text-xs font-medium">+24% this month</span>
                            </div>
                          </div>
                          <div className="absolute bottom-20 left-4 bg-white/90 rounded-lg shadow-lg p-3 w-36 animate-fade-in" style={{
                      animationDelay: '0.6s'
                    }}>
                            <div className="h-2 w-16 bg-blue-200 rounded-full mb-2"></div>
                            <div className="h-12 w-full bg-blue-100 rounded-md"></div>
                          </div>
                        </>}
                    </div>)}
                </div>

                {/* Interactive controls overlay */}
                <div className="absolute bottom-4 right-4 flex space-x-2">
                  {tabs.map((_, index) => <button key={index} className={`w-2 h-2 rounded-full transition-all ${activeTab === index ? 'bg-aether-purple w-6' : 'bg-gray-300'}`} onClick={() => setActiveTab(index)}></button>)}
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -bottom-5 -right-5 bg-aether-purple text-white px-4 py-2 rounded-lg shadow-lg transform rotate-3 animate-pulse">
                No marketplace fees!
              </div>
            </div>
          </div>
          
          {/* Right Column - Text Content */}
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              See AetherAI in action
            </h2>
            
            <p className="text-lg text-gray-600 mb-6">
              Experience how AetherAI transforms your rental car business with our intuitive platform designed specifically for hosts like you.
            </p>
            
            <div className="mb-8">
              <h3 className="font-semibold text-xl mb-3">{tabs[activeTab].name}</h3>
              <p className="text-gray-600">{tabs[activeTab].description}</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/demo">
                <Button className="bg-aether-purple hover:bg-aether-purple/90 gap-2 btn-grow">
                  <Play className="h-4 w-4" />
                  Watch Full Demo
                </Button>
              </Link>
              
              <Button variant="outline" className="gap-2 btn-grow">
                Schedule a Tour <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DemoSection; 