/**
 * Authentication types for the Mobile OTP flow
 */

// User roles
export enum UserRole {
  GUEST = 'GUEST',
  HOST = 'HOST',
  ADMIN = 'ADMIN',
  INVESTOR = 'INVESTOR',
  PARTNER = 'PARTNER'
}

// Send OTP Request
export interface SendOtpRequest {
  mobileNumber: string;
  languageCode: string;
}

// Send OTP Response
export interface SendOtpResponse {
  otpRequestId: string;
}

// Verify OTP Request
export interface VerifyOtpRequest {
  otpRequestId: string;
  otp: string;
}

// Verify OTP Response
export interface VerifyOtpResponse {
  authKey: string;
  userId: string;
  verifyEmail: boolean;
}

// Auth state interface (for Zustand store)
export interface AuthState {
  authKey: string | null;
  userId: string | null;
  isAuthenticated: boolean;
  otpRequestId: string | null;
} 