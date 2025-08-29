# Phone-based Authentication Integration

This project implements a complete authentication flow using a local Express server for phone-based OTP authentication. The implementation includes:

- Phone number and OTP-based authentication
- Protected routes with middleware
- Client-side authentication state management with Zustand
- Server-side authentication validation
- Integration with the Header component

## Authentication Server

The Express server in the `server` directory is used only for dummy purposes during development. The API domain and path will be updated with the actual API later.

## Testing the Authentication Flow

### Demo Credentials

To test the authentication, you can use any phone number. The OTP will always be `1234` for testing purposes.

### Authentication Flow

1. **Header Integration**
   - The login/logout functionality is integrated with the site Header
   - When not logged in, the header shows a "Log in" button
   - When logged in, it shows the user's name and a "Log out" button

2. **Login Process**
   - Click on "Log In" in the header to open the login modal
   - Enter any phone number
   - Request OTP (for testing, you'll automatically receive "1234")
   - Enter the OTP code and verify
   - After successful verification, the header will update to show your user info

3. **Protected Route**
   - Once logged in, you can access protected routes
   - Navigate to `/protected` to see a protected page
   - The protected page displays your user information
   - Use the header's logout button to sign out

4. **Testing Route Protection**
   - Try accessing `/protected` directly when not logged in
   - You'll be prompted to authenticate via the login modal
   - After logging in, you'll see the protected content

## Implementation Details

### Authentication API Server

The authentication system communicates with a local Express server running at `http://localhost:3001`. The server exposes these endpoints:

- **Request OTP**: `/api/auth/request-otp` - Sends a one-time password to the provided phone number (simulated)
- **Verify OTP**: `/api/auth/verify-otp` - Validates the OTP and sets authentication cookies
- **Get Current User**: `/api/auth/me` - Returns the authenticated user's data
- **Logout**: `/api/auth/logout` - Clears authentication cookies

### Key Files

- **Auth Provider**: `components/auth/AuthProvider.tsx`
- **Auth Store**: `lib/store/auth.ts`
- **Auth Service**: `lib/auth/service.ts`
- **Auth Hooks**: `hooks/auth/useAuth.ts`, `hooks/auth/useLogin.ts`, etc.
- **Header Integration**: `components/layout/Header/Header.tsx`
- **Protected Route**: `app/protected/page.tsx`
- **Middleware**: `middleware.ts`

## Security Considerations

This implementation uses best practices for authentication security:

- HTTP-only cookies for sensitive tokens
- Non-HTTP-only cookies for middleware verification
- Server-side validation of authentication
- Proper error handling

## Express Server Setup

The authentication server is located in the `server` directory and can be started with:

```bash
cd server
npm install
npm run dev
```

Make sure the server is running on port 3001 before testing the authentication flow.

## Development Notes

- The server uses in-memory storage for user data - in a production environment, you would use a proper database
- For simplicity, the OTP is always "1234" - in a real application, you would generate random OTPs and send them via SMS
- The server issues JWT tokens with a 24-hour expiration 