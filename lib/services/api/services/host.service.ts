import { 
  hostEndpoints, 
  StripeOnboardingRequest, 
  StripeOnboardingResponse 
} from '../endpoints/host.endpoints'

class HostService {
  /**
   * Initiate Stripe onboarding process
   */
  async initiateStripeOnboarding(request: StripeOnboardingRequest): Promise<StripeOnboardingResponse> {
    try {
      console.log('Initiating Stripe onboarding with request:', request)
      const response = await hostEndpoints.initiateStripeOnboarding(request)
      console.log('Stripe onboarding initiated successfully:', response)
      return response
    } catch (error) {
      console.error('Error initiating Stripe onboarding:', error)
      throw error
    }
  }
}

export const hostService = new HostService() 