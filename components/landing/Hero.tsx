'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Button } from "@/components/ui/button"
import { Play, ChevronDown, Bell } from "lucide-react"
import { useRouter } from 'next/navigation'

const Hero: React.FC = () => {
  const orbsContainer = useRef<HTMLDivElement>(null)
  const heroContent = useRef<HTMLDivElement>(null)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [subtextIndex, setSubtextIndex] = useState(0)
  const router = useRouter()
  
  const subtextOptions = [
    "Run your rental business on your terms — not a marketplace's.",
    "Get paid instantly. No percentage cuts.",
    "Fully automate your fleet management."
  ]
  
  // Add interactive orb animation
  useEffect(() => {
    if (!orbsContainer.current) return
    
    const orbs = orbsContainer.current.querySelectorAll('.bokeh')
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e
      const windowWidth = window.innerWidth
      const windowHeight = window.innerHeight
      
      orbs.forEach((orb, index) => {
        const depth = index + 1
        const moveX = (clientX - windowWidth / 2) / (10 * depth)
        const moveY = (clientY - windowHeight / 2) / (10 * depth)
        
        ;(orb as HTMLElement).style.transform = `translate(${moveX}px, ${moveY}px)`
      })
    }
    
    // Add scroll triggered animations
    const handleScroll = () => {
      if (heroContent.current) {
        const scrollTop = window.scrollY
        const opacity = Math.max(0, 1 - (scrollTop * 0.002))
        const translateY = scrollTop * 0.3
        
        heroContent.current.style.opacity = opacity.toString()
        heroContent.current.style.transform = `translateY(${translateY}px)`
      }
    }
    
    // Add particle animation
    const createParticles = () => {
      const particles = document.querySelector('.particles')
      if (!particles) return
      
      for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div')
        particle.className = 'particle'
        particle.style.left = `${Math.random() * 100}%`
        particle.style.animationDelay = `${Math.random() * 10}s`
        particle.style.animationDuration = `${5 + Math.random() * 10}s`
        particle.style.opacity = `${0.1 + Math.random() * 0.5}`
        particles.appendChild(particle)
      }
    }
    
    // Notification animation
    const showNotifications = () => {
      const notifications = [
        { name: "Lauren J.", car: "Tesla Model Y", time: "6:00 PM Today" },
        { name: "Michael R.", car: "Honda Civic", time: "Tomorrow at 10 AM" },
        { name: "Emily S.", car: "BMW 3-Series", time: "In 3 hours" }
      ]
      
      let index = 0
      
      // Show first notification after 3 seconds
      setTimeout(() => {
        showNotification(notifications[index])
        index = (index + 1) % notifications.length
      }, 3000)
      
      // Show additional notifications periodically
      setInterval(() => {
        showNotification(notifications[index])
        index = (index + 1) % notifications.length
      }, 15000)
    }
    
    const showNotification = (data: { name: string; car: string; time: string }) => {
      const notification = document.getElementById('booking-notification')
      if (!notification) return
      
      const nameEl = notification.querySelector('.notification-name')
      const carEl = notification.querySelector('.notification-car')
      const timeEl = notification.querySelector('.notification-time')
      
      if (nameEl) nameEl.textContent = data.name
      if (carEl) carEl.textContent = data.car
      if (timeEl) timeEl.textContent = data.time
      
      notification.classList.add('show-notification')
      
      setTimeout(() => {
        notification.classList.remove('show-notification')
      }, 8000)
    }
    
    // Rotation effect for subtext
    const rotateSubtext = () => {
      setSubtextIndex((prevIndex) => (prevIndex + 1) % subtextOptions.length)
    }
    
    const subtextInterval = setInterval(rotateSubtext, 5000)
    
    createParticles()
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('scroll', handleScroll)
    showNotifications()
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
      clearInterval(subtextInterval)
    }
  }, [subtextOptions.length])

  const openDemoVideo = () => {
    setIsVideoPlaying(true)
  }

  const closeDemoVideo = () => {
    setIsVideoPlaying(false)
  }

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden">
      {/* Enhanced Bokeh background elements with parallax effect */}
      <div className="particles absolute inset-0 pointer-events-none"></div>
      <div ref={orbsContainer} className="absolute inset-0">
        <div className="bokeh w-64 h-64 bg-green-400/30 left-0 top-20 animate-float hover:opacity-70 transition-opacity duration-700 blur-2xl absolute"></div>
        <div className="bokeh w-72 h-72 bg-aether-magenta/30 right-10 bottom-40 animate-float hover:opacity-70 transition-opacity duration-700 blur-2xl absolute" style={{ animationDelay: '2s' }}></div>
        <div className="bokeh w-80 h-80 bg-aether-cyan/30 bottom-0 left-20 animate-float hover:opacity-70 transition-opacity duration-700 blur-2xl absolute" style={{ animationDelay: '4s' }}></div>
        <div className="bokeh w-48 h-48 bg-aether-blue/30 top-40 right-20 animate-float hover:opacity-70 transition-opacity duration-700 blur-2xl absolute" style={{ animationDelay: '1s' }}></div>
        <div className="bokeh w-56 h-56 bg-yellow-300/30 bottom-20 left-40 animate-float hover:opacity-70 transition-opacity duration-700 blur-2xl absolute" style={{ animationDelay: '3s' }}></div>
      </div>
      
      {/* Animated grid pattern overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10 z-0"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMwLTkuOTQtOC4wNi0xOC0xOC0xOHY2YzYuNjI3IDAgMTIgNS4zNzMgMTIgMTJoNnptLTYgNnY2YzAgOS45NCA4LjA2IDE4IDE4IDE4di02Yy02LjYyNyAwLTEyLTUuMzczLTEyLTEyaC02em0tMTIgMGMwIDkuOTQgOC4wNiAxOCAxOCAxOHYtNmMtNi42MjcgMC0xMi01LjM3My0xMi0xMmgtNnptNi02di02QzE0LjA2IDEyIDYgMy45NCA2IDEyaDZjMCA2LjYyNyA1LjM3MyAxMiAxMiAxMnYtNnoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')]" style={{ opacity: 0.03 }}></div>
      
      {/* Hero Content - Now Centered */}
      <div ref={heroContent} className="max-w-5xl mx-auto text-center z-10 mt-12">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6 animate-fade-in">
          Your Fleet. Your Prices.<br />Your Platform.
        </h1>
        <p className="text-xl md:text-2xl text-white/90 mb-6 max-w-3xl mx-auto animate-fade-in h-12" style={{ animationDelay: '0.2s' }}>
          {subtextOptions[subtextIndex]}
        </p>

        {/* Stats Bar - New Addition */}
        <div className="flex flex-wrap justify-center items-center gap-6 mb-8 text-white/70 text-sm md:text-base animate-fade-in" style={{ animationDelay: '0.3s', letterSpacing: '0.5px' }}>
          <div className="flex items-center gap-2">
            <span className="text-aether-cyan">🚗</span> 
            <span>12,000+ rentals booked</span>
          </div>
          <div className="hidden md:block h-4 w-px bg-white/20"></div>
          <div className="flex items-center gap-2">
            <span className="text-aether-magenta">💰</span>
            <span>$128M earned by hosts</span>
          </div>
          <div className="hidden md:block h-4 w-px bg-white/20"></div>
          <div className="flex items-center gap-2">
            <span className="text-aether-purple">🌎</span>
            <span>Trusted in 41 U.S. cities</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <Button 
            size="lg" 
            variant="default"
            className="rounded-full px-8 py-6 text-lg hover:scale-[0.97] active:scale-[0.95] transition-transform duration-300"
            onClick={() => router.push('/host/onboarding/user')}
          >
            Get Started
          </Button>
          <Button variant="ghost" size="lg" onClick={openDemoVideo} className="text-white hover:bg-white/20 rounded-full px-8 py-6 text-lg group transition-all duration-300 flex items-center hover:scale-[0.97] active:scale-[0.95]">
            <Play className="mr-2 h-5 w-5" /> 
            Watch Demo
          </Button>
        </div>
      </div>

      {/* Notification Toast - New Addition */}
      <div id="booking-notification" className="fixed bottom-6 right-6 z-40 bg-black/80 text-white px-4 py-3 rounded-lg shadow-lg backdrop-blur-sm border border-white/10 transform translate-y-20 opacity-0 transition-all duration-500">
        <div className="flex items-center gap-3">
          <div className="bg-aether-purple h-8 w-8 rounded-full flex items-center justify-center">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-medium">New Booking</div>
            <div className="text-xs text-white/70">
              <span className="notification-car">Tesla Model Y</span> just booked by <span className="notification-name">Lauren J.</span>
            </div>
            <div className="text-xs text-white/70">
              Pickup: <span className="notification-time">6:00 PM Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center text-white/80 animate-pulse cursor-pointer">
        <span className="text-sm mb-2">Scroll to explore</span>
        <ChevronDown className="h-5 w-5" />
      </div>

      {/* Demo Video Modal */}
      {isVideoPlaying && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={closeDemoVideo}>
          <div className="bg-white rounded-xl overflow-hidden w-full max-w-4xl shadow-2xl transform transition-all duration-300" onClick={e => e.stopPropagation()}>
            <div className="relative aspect-video">
              {/* Replace with actual video embed */}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                <div className="text-white text-xl font-medium">AetherAI Platform Demo</div>
              </div>
            </div>
            <div className="p-4 flex justify-between items-center">
              <h3 className="font-semibold text-lg">See how AetherAI empowers rental hosts</h3>
              <Button variant="ghost" size="sm" onClick={closeDemoVideo}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {/* Live chat widget mockup */}
      <div className="fixed bottom-6 left-6 z-40">
        <button 
          className="bg-aether-purple text-white h-14 w-14 rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform duration-300 group"
          aria-label="Open live chat"
        >
          <div className="absolute top-0 right-0 h-3 w-3 bg-green-400 rounded-full"></div>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 group-hover:scale-110 transition-transform">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
          </svg>
        </button>
      </div>
    </section>
  )
}

export default Hero 