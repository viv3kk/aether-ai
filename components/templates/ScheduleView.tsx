'use client'

import { ScheduleStatsCards } from './ScheduleStatsCards'
import { ScheduledTemplatesFilters } from './ScheduledTemplatesFilters'
import { ScheduledMessagesTable } from './ScheduledMessagesTable'

export function ScheduleView() {
  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <ScheduleStatsCards />

      {/* Filters */}
      <ScheduledTemplatesFilters />

      {/* Scheduled Messages Table */}
      <ScheduledMessagesTable />
    </div>
  )
} 