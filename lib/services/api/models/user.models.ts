import { UserRole } from './auth.models';

/**
 * User role with permissions interface
 */
export interface UserRoleWithPermissions {
  role: UserRole;
  permissions: string[];
}

/**
 * User profile interface
 * Represents the data returned by the GET /user/secure/profile endpoint
 */
export interface UserProfile {
  id: string;
  mobileNumber: string;
  email: string | null;
  name: string;
  roles: UserRoleWithPermissions[];
  onboardingId: string | null;
  isIdentityVerified: boolean | null;
  identityVerificationFailedReason: string | null;
  identityVerifiedAt: string | null;
}

/**
 * User state interface (for Zustand store)
 */
export interface UserState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
}

export interface UpdateUserProfileRequest {
  name: string
  email: string
}

export interface UpdateUserProfileResponse {
  id: string
  mobileNumber: string
  email: string
  name: string
  onboardingId: string | null
  roles: {
    role: string
    permissions: string[]
  }[]
  isIdentityVerified: boolean | null
  identityVerificationFailedReason: string | null
  identityVerifiedAt: string | null
}

/**
 * Stripe identity verification request interface
 */
export interface StripeIdentityVerificationRequest {
  returnUrl: string
}

/**
 * Stripe identity verification response interface
 */
export interface StripeIdentityVerificationResponse {
  clientSecret: string
} 