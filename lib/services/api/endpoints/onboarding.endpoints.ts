import { createApiService } from '../client/endpointFactory';
import { OnboardingStep } from '@/lib/types/onboarding';
import { RequestOptions } from '../types';

/**
 * Types for onboarding endpoints
 */
export interface LocationStepRequest {
  step: OnboardingStep.LOCATION;
  country: string;
  state: string;
  zip: string;
  city: string;
  address: string;
  street: string;
  coordinates: {
    lat: number;
    lon: number;
  };
}

export interface VinStepRequest {
  step: OnboardingStep.VIN;
  vin: string;
  vehicleData?: {
    make?: string;
    model?: string;
    year?: number;
    bodyType?: string;
    trim?: string;
  };
}

export interface VehicleDetailsStepRequest {
  step: OnboardingStep.VEHICLE_DETAILS;
  make: string;
  model: string;
  year: number;
  color?: string;
  trim?: string;
}

export interface LicensePlateStepRequest {
  step: OnboardingStep.VEHICLE_DETAILS;
  licensePlateNumber: string;
  licensePlateState: string;
  description?: string;
}

export interface ImageUploadsStepRequest {
  step: OnboardingStep.IMAGE_UPLOADS;
  images: Array<{
    id: string;
    relativePath: string;
    name: string;
  }>;
}

export type SaveProgressRequest = 
  | LocationStepRequest 
  | VinStepRequest 
  | VehicleDetailsStepRequest 
  | LicensePlateStepRequest
  | ImageUploadsStepRequest;

export interface SearchPlacesResponse {
  predictions: Array<{
    placeId: string;
    description: string;
    mainText: string;
    secondaryText: string;
  }>;
}

export interface PlaceDetailsResponse {
  details: {
    placeId: string;
    address: string;
    lat: number;
    lng: number;
  };
}

export interface ValidateVinResponse {
  valid: boolean;
  vehicleData?: {
    make?: string;
    model?: string;
    modelYear?: string;
    trim?: string;
    bodyType?: string;
  };
  message?: string;
  error?: string;
}

export interface ValidateVinRequest {
  id: string;
  type: 'VIN';
}

interface StepData<T> {
  completed: boolean;
  step: string;
  data: T;
}

export interface OnboardingInfoResponse {
  onboardingId: string;
  steps: {
    LOCATION?: StepData<LocationStepRequest>;
    VIN?: StepData<VinStepRequest>;
    LICENSE_PLATE?: StepData<LicensePlateStepRequest>;
    IMAGES?: StepData<ImageUploadsStepRequest>;
  };
  completed: boolean;
}

/**
 * Onboarding API endpoints
 * Provides methods for the vehicle onboarding flow
 */
export const onboardingEndpoints = createApiService('', (endpoint, path) => ({

  getOnboardingInfo: (onboardingId: string) => endpoint<RequestOptions, OnboardingInfoResponse>(
    `${path}secure/vehicle/onboarding/${onboardingId}`,
    'GET'
  ),

  /**
   * Save progress for a specific onboarding step
   * @param data Object containing step and associated data
   * @returns Promise with the saved data
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  saveStepProgress: endpoint<SaveProgressRequest, any>(
    `${path}secure/vehicle/onboarding`, 
    'POST'
  ),
  
  /**
   * Search for places using Google Places API
   * @param query The search query string
   * @returns Promise with search results
   */
  searchPlaces: endpoint<RequestOptions, SearchPlacesResponse>(
    `${path}places/search`,
    'GET'
  ),
  
  /**
   * Get place details using Google Places API
   * @param placeId The Google Places ID
   * @returns Promise with place details
   */
  getPlaceDetails: endpoint<RequestOptions, PlaceDetailsResponse>(
    `${path}places/details`,
    'GET'
  ),
  
  /**
   * Validate VIN number
   * @param vin VIN number to validate
   * @returns Promise with validation result and vehicle info if available
   */
  validateVin: endpoint<RequestOptions, ValidateVinResponse>(
    `${path}secure/vehicle/verify`,
    'GET'
  ),
})); 


