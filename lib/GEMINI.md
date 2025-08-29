
# Gemini Code Assist Configuration for Lib Directory

This document provides instructions and context for the Gemini Code Assist extension, enabling it to understand and effectively assist with the code in the `lib` directory.

## Overview

This directory contains a collection of utility functions, hooks, and other shared code that is used throughout the application. It is organized into subdirectories based on functionality.

### Subdirectories

- **`animations/`**: Contains animations and transitions.
- **`api/`**: Contains functions for making API requests.
- **`auth/`**: Contains authentication-related utility functions and hooks.
- **`data/`**: Contains static data, such as lists of states or countries.
- **`hooks/`**: Contains custom React hooks.
- **`providers/`**: Contains React context providers.
- **`services/`**: Contains business logic and services.
- **`types/`**: Contains custom TypeScript types and interfaces.
- **`utils/`**: Contains general utility functions.
- **`validation/`**: Contains validation schemas and functions.
- **`zustand/`**: Contains Zustand stores for state management.

### Key Files

- **`utils.ts`**: A collection of general utility functions.
- **`hooks/use-auth.ts`**: A hook for accessing authentication state.
- **`hooks/use-onboarding.ts`**: A hook for accessing onboarding state.
- **`zustand/auth.ts`**: The Zustand store for authentication state.
- **`zustand/onboarding.ts`**: The Zustand store for onboarding state.
