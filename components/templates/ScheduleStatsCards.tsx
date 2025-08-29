'use client'

import { Clock, CheckCircle, AlertTriangle, Send } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { useScheduleMessageStats } from '@/lib/hooks/use-templates'

interface StatCardProps {
  title: string
  value: number
  icon: React.ReactNode
  color: string
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <Card className="bg-white border border-gray-200 shadow-sm">
      <CardContent className="px-4 py-2">
        <div className="flex items-center space-x-2">
          <div className={`p-1 rounded-lg ${color}`}>
            {icon}
          </div>
          <div>
            <p className="text-xs font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function ScheduleStatsCards() {
  const { data: stats, isLoading, isError } = useScheduleMessageStats()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-white border border-gray-200 shadow-sm">
            <CardContent className="px-4 py-2">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 bg-gray-200 rounded-lg animate-pulse" />
                <div className="space-y-0.5">
                  <div className="h-3 bg-gray-200 rounded w-14 animate-pulse" />
                  <div className="h-7 bg-gray-200 rounded w-10 animate-pulse" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Scheduled"
          value={0}
          icon={<Clock className="h-6 w-6 text-blue-600" />}
          color="bg-blue-100"
        />
        <StatCard
          title="Sent"
          value={0}
          icon={<CheckCircle className="h-6 w-6 text-green-600" />}
          color="bg-green-100"
        />
        <StatCard
          title="Failed"
          value={0}
          icon={<AlertTriangle className="h-6 w-6 text-red-600" />}
          color="bg-red-100"
        />
        <StatCard
          title="Today"
          value={0}
          icon={<Send className="h-6 w-6 text-purple-600" />}
          color="bg-purple-100"
        />
      </div>
    )
  }

  const scheduledCount = stats?.totalScheduled || 0
  const sentCount = stats?.totalSent || 0
  const failedCount = stats?.totalFailed || 0
  const todayCount = 0 // TODO: Calculate today's count from API

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatCard
        title="Scheduled"
        value={scheduledCount}
        icon={<Clock className="h-6 w-6 text-blue-600" />}
        color="bg-blue-100"
      />
      <StatCard
        title="Sent"
        value={sentCount}
        icon={<CheckCircle className="h-6 w-6 text-green-600" />}
        color="bg-green-100"
      />
      <StatCard
        title="Failed"
        value={failedCount}
        icon={<AlertTriangle className="h-6 w-6 text-red-600" />}
        color="bg-red-100"
      />
      <StatCard
        title="Today"
        value={todayCount}
        icon={<Send className="h-6 w-6 text-purple-600" />}
        color="bg-purple-100"
      />
    </div>
  )
} 