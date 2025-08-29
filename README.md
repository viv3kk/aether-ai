# AetherAI - Consumer Web Platform

## Overview
AetherAI is a powerful, all-in-one software platform and rental ecosystem that enables car rental operators, guests, third-party vendors, and investors to seamlessly operate, scale, and monetize their vehicle fleets. Built as a modern alternative to platforms like Turo and HQ Rental Software, the platform offers complete control, automation, and flexibility with an integrated suite of tools for every user role.

## Tech Stack
- **Framework**: Next.js 15.2.3 with App Router
- **Language**: TypeScript
- **Styling**: 
  - Tailwind CSS for utility-first styling
- **State Management**: Zustand, React-query
- **UI Components**: 
  - Shadcn UI
  - Radix UI primitives
- **Fonts**: Inter
- **Development Tools**:
  - ESLint for code linting
  - Turbopack for development
  - TypeScript for type safety

## Project Structure
```
consumer-website/
├── app/
│   ├── (host)/
│   │   └── host/
│   │       └── dashboard/
│   │           ├── bookings/
│   │           │   ├── [bookingId]/
│   │           │   │   └── components/
│   │           │   │       └── msg-chat-tab.tsx   # Chat UI for booking details
│   │           │   │   └── page.tsx              # Booking detail page
│   │           │   └── page.tsx                  # Bookings list page
│   │           ├── calendar/
│   │           │   └── components/               # Calendar UI components
│   │           │   └── page.tsx                  # Calendar view
│   │           ├── earnings/
│   │           │   └── page.tsx                  # Earnings summary
│   │           ├── messages/
│   │           │   └── page.tsx                  # Messages/inbox
│   │           ├── overview/
│   │           │   ├── components/
│   │           │   └── page.tsx                  # Host overview dashboard
│   │           ├── performance/
│   │           │   └── page.tsx                  # Performance analytics
│   │           ├── profile/
│   │           │   └── page.tsx                  # Host profile
│   │           ├── reviews/
│   │           │   └── page.tsx                  # Reviews and ratings
│   │           ├── telematics/
│   │           │   └── page.tsx                  # Telematics data
│   │           ├── vehicles/
│   │           │   ├── [id]/
│   │           │   │   └── components/           # Vehicle-specific components
│   │           │   │   └── page.tsx              # Vehicle detail page
│   │           │   └── page.tsx                  # Vehicles list page
│   │           └── page.tsx                      # Dashboard home/landing
│   ├── (auth)/                 # Authentication routes group
│   ├── (main)/                 # Main content routes group
│   │   ├── hosts/              # Host-related pages
│   │   ├── investors/          # Investor pages
│   │   └── partners/           # Partner pages
│   ├── api/                    # API route handlers
│   ├── counter/                # Demo page for Zustand store
│   ├── globals.css             # Global styles
│   ├── layout.tsx              # Root layout with providers
│   └── page.tsx                # Home page
├── components/                 # React components
│   ├── layout/                 # Layout components
│   │   ├── Header/             # Header components
│   │   └── Footer/             # Footer components
│   ├── shared/                 # Shared/common components
│   ├── ui/                     # UI components (buttons, inputs, etc.)
│   └── QueryClientProvider.tsx # React Query provider
├── lib/                        # Library code and utilities
│   ├── animations/             # Animation-related utilities
│   ├── zustand/                # Zustand store implementation
│   │   ├── store.ts            # Store factory (per-request)
│   │   ├── store-provider.tsx  # Context provider for store
│   │   └── createSelectors.ts  # Selector utilities
│   ├── motion.ts               # Animation utilities
│   └── utils.ts                # General utilities
│   ├── hooks/
│   │   ├── use-booking.ts           # Booking hooks
│   │   └── use-booking-chat.ts      # Chat API hooks (React Query)
│   ├── services/
│   │   └── api/
│   │       ├── endpoints/
│   │       │   ├── booking.endpoints.ts
│   │       │   └── chat.endpoints.ts    # Chat API endpoints (service layer)
│   │       ├── services/
│   │       │   ├── booking.service.ts
│   │       │   └── chat.service.ts      # Chat API service logic
│   │       └── models/
│   │           └── booking.models.ts    # Types for booking & chat
│   ├── constants/
│   │   ├── booking.ts
│   │   ├── polling.ts                  # Polling interval constants
│   │   └── index.ts
│   ├── utils/
│   │   └── time.ts                     # Time/date formatting utils
├── hooks/                      # Custom React hooks
│   └── auth/                   # Authentication hooks
├── types/                      # TypeScript type definitions
│   └── auth/                   # Authentication-related types
├── public/                     # Static assets
│   ├── animations/             # Animation assets
│   └── images/                 # Image assets
├── middleware.ts               # Next.js middleware
├── .env                        # Base environment variables
├── .env.local                  # Local environment variables
├── .env.qa                     # QA environment variables
└── package.json                # Project dependencies
```

- **All dashboard routes** (bookings, calendar, earnings, messages, overview, performance, profile, reviews, telematics, vehicles) are shown with their nested structure.
- **Chat logic** is separated into its own endpoints, service, and React Query hooks for maintainability.
- **Polling intervals** and **timestamp formatting** are centralized in `lib/constants/polling.ts` and `lib/utils/time.ts`.
- The chat UI is implemented in `msg-chat-tab.tsx` and integrated into the booking detail page.

## Getting Started

### Prerequisites
- Node.js 18.x or later
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start development server with local environment
npm run dev:local

# Start with QA environment
npm run dev:qa

# Start with production environment
npm run dev:prod

# Build for production
npm run build

# Start production server
npm start
```

### Stripe Identity Verification Setup

The platform includes Stripe Identity verification for host onboarding. To set this up:

1. **Create a Stripe Account**
   - Sign up at [https://stripe.com](https://stripe.com)
   - Complete your account setup

2. **Enable Identity Verification**
   - Go to your Stripe Dashboard
   - Navigate to "Identity" in the left sidebar
   - Enable Identity verification for your account

3. **Get API Keys**
   - Go to "Developers" → "API keys" in your Stripe Dashboard
   - Copy your Publishable key and Secret key

4. **Configure Environment Variables**
   Create a `.env.local` file in the project root:
   ```bash
   # Stripe Configuration
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
   STRIPE_SECRET_KEY=sk_test_your_secret_key_here
   ```

5. **Test the Integration**
   - Start the development server: `npm run dev`
   - Navigate to `/host/onboarding/user`
   - Complete the user info step
   - Test the identity verification flow

**Note**: For production, replace test keys with live keys and ensure your Stripe account is fully activated.

## Platform Features

### 1. Admin Experience
Exclusive dashboard for internal use by Ahmed and the core AetherAI team to manage the full platform.

**Key Features:**
- Host Management
- Fleet Oversight
- Investor Management
- Insurance Policy Monitor
- Email Automation & Compliance
- Third-Party Vendor Logs
- Add-On Service Management

### 2. Host Experience
Empowers independent rental operators to manage their fleets autonomously.

**Core Features:**
- Host Dashboard
- Onboarding System
- Fleet Management
- Guest Verification
- CRM & Templates
- Invoicing & Quotes
- Co-Host Tools
- Dynamic Pricing Engine

### 3. Guest Experience
Allows users to book vehicles for personal or business use.

**Core Features:**
- Account Creation
- Booking Flow
- Guest Dashboard
- Toggle to Host Mode

### 4. Investor Experience
Enables vehicle owners to passively earn income through vehicle rentals.

**Core Features:**
- Investor Dashboard
- Earnings Breakdown
- Vehicle Status
- Alerts & Emails
- Choose My Manager

### 5. Partner Portals
Facilitates third-party businesses in renting cars for their customers.

**Core Features:**
- Business Account Login
- Customer Booking Flow
- Document Upload
- Invoice Management
- Access Type

### 6. Add-On Services & Monetization Tools
Integrates auxiliary revenue streams that benefit both platform and users.

**Upcoming Features:**
- Insurance Sales & Renewal Quotes
- Tax Filing Services
- Wrap & Branding Services
- Loyalty Programs

## Platform Infrastructure

### Key Systems
- Real-time messaging engine (Host ↔ Guest)
- Role-based dashboards ensuring data separation
- PostgreSQL database for robust data management
- Stripe integration for payment processing
- AWS S3 for secure document and image storage
- Admin-only dashboards with full visibility
- Planned AI-based features for pricing optimization, fraud detection, and availability prediction

## Development Guidelines

### Code Style
- Follow Standard.js rules
- Use functional and declarative programming patterns
- Implement proper error handling and edge cases
- Use descriptive variable names with auxiliary verbs
- Follow TypeScript best practices

### React Best Practices
- Use functional components with prop-types
- Implement hooks correctly
- Create custom hooks for reusable logic
- Use React.memo() for performance optimization
- Implement proper error boundaries
- Use cleanup functions in useEffect

### State Management
- Use Zustand for global state with per-request store pattern
- Create stores with factory functions, not as global singletons
- Handle SSR and client-side hydration properly
- Lift state up when needed
- Use context for intermediate state sharing

### UI and Styling
- Use Shadcn UI and Radix UI for components
- Implement responsive design with Tailwind CSS
- Follow mobile-first approach

### Performance Optimization
- Minimize 'use client' directives
- Use React Server Components where possible
- Implement proper code splitting
- Optimize images and assets
- Use PurgeCSS with Tailwind

## Authentication Flow
The application uses a phone number and OTP-based authentication flow:
1. User enters phone number
2. Backend sends OTP to the phone number
3. User verifies with OTP
4. System returns authKey and userId
5. Profile data is fetched using the authKey

## Contributing
Please read our contributing guidelines before submitting pull requests.

## License
This project is proprietary and confidential.