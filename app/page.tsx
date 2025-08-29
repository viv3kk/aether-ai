'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import Header from '@/components/landing/Header'
import Hero from '@/components/landing/Hero'
import Features from '@/components/landing/Features'
import DemoSection from '@/components/landing/DemoSection'
import Pricing from '@/components/landing/Pricing'
import Testimonials from '@/components/landing/Testimonials'
import Footer from '@/components/landing/Footer'

export default function LandingPage() {
  const orbs = useRef<HTMLDivElement>(null);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [stickyHeader, setStickyHeader] = useState(false);

  // Enhanced scroll animation effect
  useEffect(() => {
    const handleScroll = () => {
      const elements = document.querySelectorAll('.animate-on-scroll');
      const windowHeight = window.innerHeight;
      
      elements.forEach(element => {
        const position = element.getBoundingClientRect();
        
        // If element is in viewport
        if(position.top < windowHeight * 0.85 && position.bottom >= 0) {
          element.classList.add('animate-fade-in');
          element.classList.remove('opacity-0');
        }
      });

      // Parallax effect for orbs
      if (orbs.current) {
        const scrollY = window.scrollY;
        const orbElements = orbs.current.querySelectorAll('.floating-orb');
        
        orbElements.forEach((orb, index) => {
          const speed = 0.05 + (index * 0.02);
          (orb as HTMLElement).style.transform = `translateY(${scrollY * speed}px)`;
        });
      }
      
      // Add reveal animations for elements with reveal classes
      const revealElements = document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up');
      revealElements.forEach(element => {
        const position = element.getBoundingClientRect();
        
        // If element is in viewport
        if(position.top < windowHeight * 0.8) {
          element.classList.add('in-view');
        }
      });
      
      // Control sticky header visibility
      if (window.scrollY > 300) {
        setStickyHeader(true);
      } else {
        setStickyHeader(false);
      }
      
      // Show/hide scroll to top button
      if (window.scrollY > window.innerHeight) {
        setShowScrollToTop(true);
      } else {
        setShowScrollToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    // Initial check for elements in viewport
    handleScroll();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div className="min-h-screen flex flex-col overflow-hidden">
      {/* Sticky header that appears on scroll */}
      <div className={`sticky-header ${stickyHeader ? 'visible' : ''}`}>
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="font-bold text-xl text-gray-900">AetherAI</div>
          <div className="flex items-center gap-6">
            <a href="#features" className="text-sm text-gray-600 hover:text-aether-purple transition-colors">Features</a>
            <a href="#demo-section" className="text-sm text-gray-600 hover:text-aether-purple transition-colors">Demo</a>
            <a href="#pricing" className="text-sm text-gray-600 hover:text-aether-purple transition-colors">Pricing</a>
            <button className="bg-aether-purple text-white px-4 py-2 rounded-md text-sm hover:bg-aether-purple/90 transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </div>

      <div className="gradient-background min-h-screen relative">
        <Header />
        <Hero />
        
        {/* Animated floating orbs */}
        <div ref={orbs} className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="floating-orb absolute w-80 h-80 rounded-full bg-white/5 blur-3xl top-20 -left-20 animate-float"></div>
          <div className="floating-orb absolute w-96 h-96 rounded-full bg-white/5 blur-3xl bottom-40 -right-20 animate-float" style={{ animationDelay: '2s' }}></div>
          <div className="floating-orb absolute w-64 h-64 rounded-full bg-white/5 blur-3xl -bottom-20 left-1/3 animate-float" style={{ animationDelay: '4s' }}></div>
        </div>
      </div>

      {/* Features section with "The AetherAI Edge" */}
      <div className="relative">
        <div className="animate-on-scroll opacity-0">
          <Features />
        </div>
        
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
          <div className="absolute w-96 h-96 rounded-full bg-aether-purple/5 blur-3xl -top-48 -left-48"></div>
          <div className="absolute w-80 h-80 rounded-full bg-aether-cyan/5 blur-3xl bottom-20 right-0"></div>
        </div>
      </div>
      
      {/* Demo Section */}
      <DemoSection />
      
      {/* Testimonials Section - Added here */}
      <Testimonials />

      <div className="relative">
        <div className="animate-on-scroll opacity-0">
          <Pricing />
        </div>
        
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
          <div className="absolute w-96 h-96 rounded-full bg-aether-magenta/5 blur-3xl -bottom-48 -right-48"></div>
        </div>
      </div>

      <Footer />
      
      {/* Scroll to top button */}
      {showScrollToTop && (
        <button 
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-30 bg-aether-purple text-white h-12 w-12 rounded-full shadow-lg flex items-center justify-center hover:bg-aether-purple/90 transition-colors animate-fade-in hover:scale-110 transition-transform duration-300"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
