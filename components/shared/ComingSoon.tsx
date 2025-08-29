import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface ComingSoonProps {
  title: string
  description: string
  features: string[]
  image: string
}

export function ComingSoon({ title, description, features, image }: ComingSoonProps) {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="flex-1 relative overflow-hidden h-screen">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${image})`,
            backgroundPosition: 'center 25%'
          }}
        >
          {/* Stronger gradient overlay for better text visibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/70" />
        </div>

        {/* Content */}
        <div className="relative container mx-auto px-4 py-20 h-full flex items-center">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in drop-shadow-lg">
              {title}
            </h1>
            <p className="text-xl text-white mb-8 animate-fade-in animation-delay-200 drop-shadow-md">
              {description}
            </p>

            {/* Features List */}
            <div className="space-y-4 mb-12 animate-fade-in animation-delay-300">
              {features.map((feature, index) => (
                <div 
                  key={index} 
                  className="flex items-center text-white hover:text-teal-200 transition-colors drop-shadow-md"
                >
                  <ArrowRight className="h-5 w-5 mr-3 text-teal-400" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <Link href="/find-cars">
              <Button 
                size="lg"
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-6 text-lg shadow-lg animate-fade-in animation-delay-500 font-semibold"
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
} 