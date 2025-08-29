export interface TelematicsData {
  vehicleId: string
  imei: string
  lastUpdated: Date
  location: {
    latitude: number
    longitude: number
    address: string
  }
  fuelLevel: number
  odometer: number
  engineStatus: 'running' | 'stopped' | 'idle'
  speed: number
  batteryVoltage: number
  engineTemp: number
  oilLife: number
  tirePressure: {
    frontLeft: number
    frontRight: number
    rearLeft: number
    rearRight: number
  }
}

export interface TelematicsAlert {
  id: string
  type: 'warning' | 'error' | 'info'
  title: string
  description: string
  severity: 'low' | 'medium' | 'high'
  timestamp: Date
  isActive: boolean
  vehicleId: string
}

export interface TelematicsMetric {
  name: string
  value: number | string
  unit: string
  trend: 'up' | 'down' | 'stable'
  status: 'good' | 'warning' | 'critical'
  icon: string
}

export interface TripData {
  id: string
  startTime: Date
  endTime: Date
  distance: number
  duration: number
  averageSpeed: number
  maxSpeed: number
  fuelConsumption: number
  startLocation: string
  endLocation: string
  route: Array<{
    latitude: number
    longitude: number
    timestamp: Date
  }>
}

export interface VehicleHealth {
  overallScore: number
  engineHealth: number
  batteryHealth: number
  tireHealth: number
  brakeHealth: number
  transmissionHealth: number
  lastCheck: Date
  recommendations: string[]
} 