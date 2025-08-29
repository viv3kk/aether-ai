# Maintenance Components

This directory contains the maintenance tracking components integrated from the separate maintenance repository.

## Components

### MaintenanceDashboard
The main dashboard component that orchestrates all maintenance-related functionality.

**Props:**
- None - Gets vehicle ID directly from URL params using `useParams()`

**Features:**
- Displays maintenance snapshot with key metrics
- Shows predictive maintenance alerts
- Provides task management interface
- Includes cost overview and analytics

### MaintenanceSnapshot
Displays key maintenance metrics and vehicle information.

**Props:**
- `vehicle: Vehicle` - Vehicle information
- `tasks: MaintenanceTask[]` - Array of maintenance tasks

**Features:**
- Collapsible interface
- 4-column metrics display (mileage, days since service, YTD spend, last service location)
- Maintenance summary (completed, overdue, recurring tasks)
- Recurring schedule management
- Export functionality

### PredictiveAlerts
Shows AI-generated maintenance predictions and alerts.

**Props:**
- `vehicle: Vehicle` - Vehicle information

**Features:**
- Warning and info alerts
- Confidence percentages
- Estimated due dates (days and miles)
- Schedule service actions
- Dismissible alerts

### TaskTable
Interactive table for managing maintenance tasks.

**Props:**
- `tasks: MaintenanceTask[]` - Array of tasks to display
- `viewMode: 'upcoming' | 'completed' | 'all'` - Current view filter
- `onViewModeChange: (mode) => void` - View mode change handler
- `onUpdateTask: (taskId, updates) => void` - Task update handler
- `selectedTasks: string[]` - Array of selected task IDs
- `onTaskSelection: (tasks) => void` - Task selection handler
- `onBulkAction: (action) => void` - Bulk action handler

**Features:**
- Sortable columns
- Bulk task selection
- Status indicators
- Action buttons
- Empty state handling

### CostOverview
Displays cost analytics and metrics.

**Props:**
- `tasks: MaintenanceTask[]` - Array of maintenance tasks

**Features:**
- Year-to-date costs
- Monthly costs
- Upcoming costs
- Average task cost

## Types

### Vehicle
```typescript
interface Vehicle {
  id: string
  make: string
  model: string
  year: number
  vin: string
  currentMileage: number
  image?: string
}
```

### MaintenanceTask
```typescript
interface MaintenanceTask {
  id: string
  taskType: string
  vehicle: Vehicle
  dueInMiles: number | null
  dueInDays: number | null
  serviceLocation: string
  status: 'overdue' | 'due-soon' | 'scheduled' | 'completed'
  cost: number
  isRecurring: boolean
  recurringInterval: { miles: number; days: number } | null
  dataSource: 'telematics' | 'manual'
  notes: string
  lastCompleted: Date | null
  scheduledDate?: Date
  receiptUrl?: string
}
```

### PredictiveAlert
```typescript
interface PredictiveAlert {
  id: string
  type: 'warning' | 'info'
  title: string
  description: string
  confidence: number
  estimatedDueInMiles: number
  estimatedDueInDays: number
  vehicle: Vehicle
}
```

## Integration

The maintenance section is integrated into the vehicle details page as a tab:

1. Navigate to `/host/dashboard/vehicles/[id]`
2. Click on the "Maintenance" tab
3. The MaintenanceDashboard component will load with mock data

## Mock Data

Currently uses mock data for demonstration purposes. In a production environment, this would be replaced with API calls to fetch real maintenance data.

## Styling

Uses Tailwind CSS for styling with consistent design patterns:
- Cards with shadow-sm and border
- Color-coded status indicators
- Responsive grid layouts
- Hover effects and transitions
- Accessible form controls

## Future Enhancements

- Real API integration
- Task creation and editing modals
- Service scheduling integration
- Receipt upload functionality
- Maintenance reminders and notifications
- Cost analysis charts and graphs
- Integration with telematics data 