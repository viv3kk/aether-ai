import { createApiService } from '../client/endpointFactory';
import { 
  UserProfile, 
  UpdateUserProfileRequest, 
  UpdateUserProfileResponse,
  StripeIdentityVerificationRequest,
  StripeIdentityVerificationResponse
} from '../models/user.models';
import { RequestOptions } from '../types';

/**
 * User API endpoints
 * Provides methods for user profile management
 */
export const userEndpoints = createApiService('', (endpoint, path) => ({
  /**
   * Get the current user's profile
   * Requires authentication
   * @returns User profile data
   */
  getProfile: endpoint<RequestOptions, UserProfile>(
    `${path}secure/user/profile`,
    'GET'
  ),

  /**
   * Update the current user's profile
   * Requires authentication
   * @param data Profile update data
   * @returns Updated user profile data
   */
  updateProfile: endpoint<UpdateUserProfileRequest, UpdateUserProfileResponse>(
    `${path}secure/user/profile`,
    'PUT'
  ),

  /**
   * Create Stripe identity verification session
   * Requires authentication
   * @param data Identity verification request with return URL
   * @returns Stripe client secret for identity verification
   */
  createIdentityVerification: endpoint<StripeIdentityVerificationRequest, StripeIdentityVerificationResponse>(
    `${path}secure/user/identity-verification`,
    'POST'
  ),

  // Additional user endpoints can be added here as needed
  // For example: update profile, change password, etc.
})); 