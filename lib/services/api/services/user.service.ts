import { userEndpoints } from '../endpoints/user.endpoints'
import { 
  UserProfile, 
  UpdateUserProfileRequest, 
  UpdateUserProfileResponse,
  StripeIdentityVerificationRequest,
  StripeIdentityVerificationResponse
} from '../models/user.models'
import { RequestOptions } from '../types'

export const userService = {
  /**
   * Get the current user's profile
   */
  async getProfile(options?: RequestOptions): Promise<UserProfile> {
    return userEndpoints.getProfile(options || {})
  },

  /**
   * Update the current user's profile
   */
  async updateProfile(data: UpdateUserProfileRequest): Promise<UpdateUserProfileResponse> {
    const response = await userEndpoints.updateProfile(data)
    return response
  },

  /**
   * Create Stripe identity verification session
   * @param data Identity verification request with return URL
   * @returns Stripe client secret for identity verification
   */
  async createIdentityVerification(data: StripeIdentityVerificationRequest): Promise<StripeIdentityVerificationResponse> {
    return await userEndpoints.createIdentityVerification(data)
  }
} 