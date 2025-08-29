# Google Maps Integration for Telematics

This document explains how to set up and use the Google Maps integration in the telematics dashboard.

## Setup

### 1. Install Dependencies

The required package is already installed:
```bash
npm install @vis.gl/react-google-maps
```

### 2. Configure Environment Variables

Add your Google Maps API key to your `.env.local` file:

```env
NEXT_PUBLIC_GOOGLE_MAPS_KEY=your_google_maps_api_key_here
```

### 3. Get Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Geocoding API
4. Create credentials (API Key)
5. Restrict the API key to your domain for security

## Components

### TelematicsMap.tsx
- Main map component using `@vis.gl/react-google-maps`
- Supports geocoding addresses to coordinates
- Responsive design with mobile-friendly gesture handling
- Error handling for missing API keys or geocoding failures

### LazyTelematicsMap.tsx
- Lazy-loaded wrapper to prevent SSR issues
- Uses Next.js dynamic imports with `ssr: false`
- Provides loading states and fallbacks

## Features

### ✅ Implemented Features
- **Client-side rendering only** - No SSR issues
- **Responsive design** - Works on mobile and desktop
- **Geocoding support** - Converts addresses to coordinates
- **Lazy loading** - Prevents bundle size issues
- **Error handling** - Graceful fallbacks for missing data
- **Mobile optimization** - `gestureHandling="greedy"`
- **Minimal UI** - Clean, focused map interface

### 🗺️ Map Configuration
- **Zoom level**: 15 (street level)
- **Gesture handling**: Greedy (mobile-friendly)
- **UI controls**: Only zoom control enabled
- **Map style**: Clean, minimal POI labels hidden
- **Marker**: Shows vehicle location with title

### 📍 Geocoding
- Automatically converts addresses to coordinates
- Uses Google's Geocoding API
- Handles errors gracefully
- Falls back to default coordinates if needed

## Usage

The map is integrated into the `MostRecentTrip` component and displays:
- Vehicle's last known location
- Address from telematics data
- Interactive map with marker
- Real-time coordinates from API

## Error States

The map handles various error states:
- **No API key**: Shows configuration message
- **Geocoding failed**: Shows error message
- **Loading**: Shows spinner
- **No data**: Shows placeholder

## Performance

- **Lazy loaded**: Only loads when needed
- **Client-side only**: No server-side rendering
- **Optimized bundle**: Minimal impact on initial load
- **Cached geocoding**: Avoids repeated API calls 