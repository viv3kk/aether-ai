# Chat Bubble Component

A configurable and draggable chat bubble component for the host dashboard that allows hosts to interact with AI about their car rental business.

## Components

### `ChatWidget` (Main Component)
The main component that combines the chat bubble with state management.

```tsx
import { ChatWidget } from '@/components/chat'

<ChatWidget
  initialPosition={{ x: 20, y: 20 }}
  size="md"
  variant="compact"
  onSendMessage={handleSendMessage}
  onPositionChange={(position) => {
    localStorage.setItem('chatPosition', JSON.stringify(position))
  }}
/>
```

### `ChatBubble`
The visual chat bubble component with drag functionality.

### `ChatProvider`
React context provider for managing chat state without Zustand.

## Props

### ChatWidget Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialPosition` | `Position` | `{ x: 20, y: 20 }` | Initial position from bottom-right |
| `isFixed` | `boolean` | `true` | Whether to use fixed positioning |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size of the chat bubble |
| `variant` | `'default' \| 'compact'` | `'compact'` | Display variant |
| `onSendMessage` | `(content: string, attachments?: File[]) => Promise<void>` | - | Message sending handler |
| `onPositionChange` | `(position: Position) => void` | - | Position change callback |

## Features

### ✅ Implemented
- [x] Floating chat bubble (bottom-right, configurable)
- [x] Draggable functionality (desktop & mobile)
- [x] Configurable size and position
- [x] State management with React Context
- [x] TypeScript support
- [x] Responsive design
- [x] Unread message badge
- [x] Online status indicator
- [x] Minimize/maximize functionality

### 🔄 Next Steps
- [ ] Chat modal with message history
- [ ] Message input area
- [ ] File upload functionality
- [ ] AI response integration
- [ ] Message persistence
- [ ] Emoji reactions

## Usage

### Basic Integration

```tsx
// In your layout or page component
import { ChatWidget } from '@/components/chat'

function MyComponent() {
  const handleSendMessage = async (content: string, attachments?: File[]) => {
    // Integrate with your AI API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: content, attachments })
    })
    
    const aiResponse = await response.json()
    // Handle AI response
  }

  return (
    <div>
      {/* Your page content */}
      
      <ChatWidget
        initialPosition={{ x: 20, y: 20 }}
        onSendMessage={handleSendMessage}
      />
    </div>
  )
}
```

### Custom Positioning

```tsx
// Save/restore position from localStorage
const [position, setPosition] = useState(() => {
  const saved = localStorage.getItem('chatPosition')
  return saved ? JSON.parse(saved) : { x: 20, y: 20 }
})

<ChatWidget
  initialPosition={position}
  onPositionChange={(newPosition) => {
    setPosition(newPosition)
    localStorage.setItem('chatPosition', JSON.stringify(newPosition))
  }}
/>
```

### Different Variants

```tsx
// Compact floating bubble (default)
<ChatWidget variant="compact" size="lg" />

// Extended bubble with controls
<ChatWidget variant="default" size="md" />
```

## Integration Notes

### Host Dashboard Integration
The chat widget is already integrated into the host dashboard layout (`app/(host)/host/dashboard/layout.tsx`).

### State Management
- Uses React Context instead of Zustand for simplicity
- Suitable for single chat session per dashboard visit
- Can be upgraded to Zustand later if needed

### Position Constraints
- Automatically constrains to viewport boundaries
- Supports both mouse and touch drag events
- Position is calculated from bottom-right corner

### Accessibility
- ARIA labels for screen readers
- Keyboard navigation support
- Focus management

## Technical Details

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS + Shadcn UI
- **State**: React Context (no Zustand dependency)
- **TypeScript**: Full type safety
- **Positioning**: CSS fixed/absolute with constraint logic
- **Events**: Mouse & touch event handling 