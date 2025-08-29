import { createApiService } from '../client/endpointFactory';
import {
  SendOtpRequest,
  SendOtpResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from '../models/auth.models';

/**
 * Authentication API endpoints
 * Provides methods for OTP-based authentication
 */
export const authEndpoints = createApiService('/auth', (endpoint, path) => ({
  /**
   * Send OTP for mobile login
   * @param data Request with mobile number and language code
   * @returns OTP request ID to be used for verification
   */
  sendOtp: endpoint<SendOtpRequest, SendOtpResponse>(
    `${path}/login/mobile/otp/send`,
    'POST'
  ),

  /**
   * Verify OTP to complete authentication
   * @param data Request with OTP code and request ID
   * @returns Authentication key and user ID
   */
  verifyOtp: endpoint<VerifyOtpRequest, VerifyOtpResponse>(
    `${path}/login/mobile/otp/verify`,
    'POST'
  ),
})); 