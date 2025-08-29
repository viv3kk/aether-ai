import { authEndpoints, userEndpoints } from '../../endpoints';
import { 
  SendOtpRequest, 
  VerifyOtpRequest, 
  VerifyOtpResponse
} from '../../models/auth.models';
import { UserProfile } from '../../models/user.models';
import { ApiError } from '../../interceptors';

/**
 * Authentication Service
 * Handles OTP sending, verification, and user profile management
 */
export class AuthService {
  /**
   * Send OTP to the provided mobile number
   * @param mobileNumber User's mobile number
   * @param languageCode Language code for localization (e.g., 'en', 'ar')
   * @returns Promise with the OTP request ID
   */
  async sendOtp(mobileNumber: string, languageCode: string = 'en'): Promise<string> {
    try {
      const request: SendOtpRequest = {
        mobileNumber,
        languageCode
      };
      
      const response = await authEndpoints.sendOtp(request);
      return response.otpRequestId;
    } catch (error) {
      console.error('Error sending OTP:', error);
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to send OTP. Please try again.', 500, 'OTP_SEND_FAILED');
    }
  }

  /**
   * Verify OTP sent to user's mobile
   * @param otpRequestId The request ID received from sendOtp
   * @param otp The OTP code entered by the user
   * @returns Authentication data including authKey and userId
   * Note: The backend now sets HttpOnly cookies in addition to returning the authKey
   */
  async verifyOtp(otpRequestId: string, otp: string): Promise<VerifyOtpResponse> {
    try {
      const request: VerifyOtpRequest = {
        otpRequestId,
        otp
      };
      
      // The same endpoint now handles both token and cookie authentication
      // The backend sets HttpOnly cookies in the response
      const response = await authEndpoints.verifyOtp(request);
      
      // Log success for debugging
      console.log('OTP verified successfully - credentials established via:');
      console.log('- HttpOnly cookies (not visible in JS but should be sent with future requests)');
      console.log('- Auth token in response:', response.authKey ? 'Present' : 'Missing');
      
      if (typeof document !== 'undefined') {
        // This will only show non-HttpOnly cookies for the domain
        console.log('Document cookies after auth:', document.cookie || 'No accessible cookies');
      }
      
      return response;
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to verify OTP. Please check the code and try again.', 400, 'OTP_VERIFY_FAILED');
    }
  }

  /**
   * Get the current user's profile
   * Uses HttpOnly cookies for authentication (if available)
   * Falls back to the token in the auth header if needed
   * @returns User profile data
   */
  async getUserProfile(): Promise<UserProfile> {
    try {
      console.log('Fetching user profile...');
      console.log('Authentication method:');
      
      // This will only show non-HttpOnly cookies
      if (typeof document !== 'undefined') {
        console.log('- Document cookies present:', document.cookie ? 'Yes' : 'No');
      }
      
      // Log that we're relying on HttpOnly cookies
      console.log('- Using HttpOnly cookies for auth (not visible to JavaScript)');
      
      // Make the API request with credentials: 'include'
      const profile = await userEndpoints.getProfile({});
      console.log('Profile fetch successful, cookies are working correctly');
      return profile;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      if (error instanceof ApiError && error.status === 401) {
        console.error('Unauthorized error - cookies may not be working correctly');
      }
      throw error instanceof ApiError 
        ? error 
        : new ApiError('Failed to fetch user profile.', 500, 'PROFILE_FETCH_FAILED');
    }
  }

  /**
   * Logout the current user
   * With HttpOnly cookies, backend should handle clearing cookies
   */
  async logout(): Promise<void> {
    try {
      // For cookies to be cleared, we need to make a request to the server
      // Use a simple POST request with credentials included
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      console.log('Server-side logout completed, cookies should be cleared');
    } catch (error) {
      console.error('Error during server-side logout:', error);
      // Even if server logout fails, the client will still clear local state
    }
    
    return Promise.resolve();
  }
}

// Export a singleton instance
export const authService = new AuthService(); 