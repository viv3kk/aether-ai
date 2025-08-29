import { API_CONFIG, HTTP_STATUS } from '../config';

// Global variable to avoid multiple redirects
let isRedirectingToLogin = false;

/**
 * Process the API response before returning it to the caller
 * This handles error responses, logging, and other response modifications
 */
export const processApiResponse = async (
  endpoint: string,
  response: Response
): Promise<Response> => {
  // Log response in debug mode
  if (API_CONFIG.debug) {
    console.log(`✅ API Response: ${response.status} ${endpoint}`);
  }

  // Clone the response before reading its body
  // (because response body can only be read once)
  const clonedResponse = response.clone();
  
  // If response is not ok (status outside 200-299), handle as error
  if (!response.ok) {
    let errorData;
    try {
      // Try to parse the error response as JSON
      errorData = await clonedResponse.json();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      // If not JSON, use text or empty object
      try {
        const text = await clonedResponse.text();
        errorData = { error: { message: text } };
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e2) {
        errorData = {};
      }
    }

    // For unauthorized responses, handle auth expiration
    if (response.status === HTTP_STATUS.UNAUTHORIZED) {
      console.warn('Unauthorized API request - cookie or token may have expired');
      
      // Avoid multiple redirects if running in browser
      if (typeof window !== 'undefined' && !isRedirectingToLogin) {
        isRedirectingToLogin = true;
        
        // Clear localStorage auth data for token-based auth
        try {
          const storageKey = 'ht-web-storage';
          const storedData = localStorage.getItem(storageKey);
          
          if (storedData) {
            const parsedData = JSON.parse(storedData);
            if (parsedData?.state) {
              // Clear only auth data, keep other state
              parsedData.state.authKey = null;
              parsedData.state.userId = null;
              parsedData.state.isAuthenticated = false;
              localStorage.setItem(storageKey, JSON.stringify(parsedData));
            }
          }
        } catch (e) {
          console.error('Error clearing localStorage auth data:', e);
        }
        
        // Redirect to login page
        console.log('Redirecting to login page due to auth expiration');
        window.location.href = '/login';
      }
    }

    // Create and throw a structured error
    throw {
      response,
      data: errorData,
      status: response.status,
    };
  }

  // For successful responses, return the original response
  return response;
}; 