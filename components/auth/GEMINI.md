
# Gemini Code Assist Configuration for Auth Components

This document provides instructions and context for the Gemini Code Assist extension, enabling it to understand and effectively assist with the authentication components in this project.

## Overview

This directory contains the React components related to user authentication, including login, registration, and user profile management. These components are built using TypeScript and styled with Tailwind CSS.

### Key Components

- **`LoginForm.tsx`**: A form for users to log in to their accounts.
- **`UserProfile.tsx`**: Displays the user's profile information.
- **`AuthFlowInfo.tsx`**: A component that provides information about the authentication process.
- **`AuthStatus.tsx`**: Displays the current authentication status of the user.

### State Management

Authentication state is managed using Zustand. The `useAuth` hook, located in `lib/hooks/use-auth.ts`, provides access to the user's authentication status and other related information.

### API Integration

The authentication components interact with the backend API to handle user login, registration, and other authentication-related tasks. The API routes are defined in the `app/api/auth/` directory.

### Styling

Styling is done using Tailwind CSS. Custom styles for these components can be found in the respective component files.
