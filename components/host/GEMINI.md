
# Gemini Code Assist Configuration for Host Components

This document provides instructions and context for the Gemini Code Assist extension, enabling it to understand and effectively assist with the host-related components in this project.

## Overview

This directory contains React components specifically designed for hosts, who are users that list their vehicles for rent. These components are built using TypeScript and styled with Tailwind CSS.

### Key Components

- **`StripeOnboardingModal.tsx`**: A modal that guides hosts through the Stripe onboarding process, allowing them to connect their Stripe account and receive payments.

### Stripe Integration

The host components are tightly integrated with Stripe to handle payments and onboarding. The `use-host-onboarding` hook, located in `lib/hooks/use-host-onboarding.ts`, manages the Stripe onboarding process.

### Styling

Styling is done using Tailwind CSS. Custom styles for these components can be found in the respective component files.
