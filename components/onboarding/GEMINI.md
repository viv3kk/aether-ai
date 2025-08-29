
# Gemini Code Assist Configuration for Onboarding Components

This document provides instructions and context for the Gemini Code Assist extension, enabling it to understand and effectively assist with the onboarding components in this project.

## Overview

This directory contains the React components for the user and vehicle onboarding process. These components guide new users through the necessary steps to create an account and list their vehicles on the platform. They are built using TypeScript and styled with Tailwind CSS.

### Key Components

- **`UserStepper.tsx`**: A stepper component that guides users through the account creation process.
- **`VehicleStepper.tsx`**: A stepper component that guides users through the process of listing a new vehicle.
- **`StepVin.tsx`**: A step in the vehicle onboarding process where users enter their vehicle's VIN.
- **`StepVehicleDetails.tsx`**: A step where users provide details about their vehicle.
- **`StepLocation.tsx`**: A step where users specify the location of their vehicle.
- **`StepImageUpload.tsx`**: A step where users upload images of their vehicle.
- **`VinConfirmationModal.tsx`**: A modal that displays the vehicle information retrieved from the VIN and asks for confirmation.
- **`VehicleUploadCongratsModal.tsx`**: A modal that congratulates the user after successfully listing their vehicle.

### State Management

Onboarding state is managed using Zustand. The `useOnboarding` hook, located in `lib/hooks/use-onboarding.ts`, provides access to the onboarding state and related functions.

### API Integration

The onboarding components interact with the backend API to create new users and vehicles. The API routes for onboarding are defined in the `app/api/onboarding/` directory.

### Styling

Styling is done using Tailwind CSS. Custom styles for these components can be found in the respective component files.
