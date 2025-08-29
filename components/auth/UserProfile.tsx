'use client'

import { useUser, useAuth } from '@/lib/hooks'

/**
 * Component to display the authenticated user's profile
 * Relies on the useUser hook to fetch and display user data
 */
export function UserProfile() {
  const { profile, isLoading, error } = useUser()
  const { logout } = useAuth()
  
  if (isLoading) {
    return (
      <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow-md">
        <p className="text-center">Loading profile...</p>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow-md">
        <p className="text-red-500 mb-4">Error loading profile: {error.message}</p>
        <button
          onClick={logout}
          className="w-full bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          Logout
        </button>
      </div>
    )
  }
  
  if (!profile) {
    return (
      <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow-md">
        <p className="text-center mb-4">No profile data available</p>
        <button
          onClick={logout}
          className="w-full bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          Logout
        </button>
      </div>
    )
  }
  
  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-4">User Profile</h2>
      
      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-500">Name</p>
          <p className="font-medium">{profile.name}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">Email</p>
          <p className="font-medium">{profile.email || 'Not provided'}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">Mobile</p>
          <p className="font-medium">{profile.mobileNumber}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">User ID</p>
          <p className="font-medium text-gray-700 text-sm">{profile.id}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">Roles</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {profile.roles.map((roleObj) => (
              <div key={roleObj.role} className="flex flex-col gap-1">
              <span 
                className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800"
              >
                  {roleObj.role}
                </span>
                <div className="flex flex-wrap gap-1">
                  {roleObj.permissions.map((permission) => (
                    <span 
                      key={permission}
                      className="inline-block px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600"
                    >
                      {permission}
              </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-6">
        <button
          onClick={logout}
          className="w-full bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          Logout
        </button>
      </div>
    </div>
  )
} 