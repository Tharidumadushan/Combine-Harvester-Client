'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import { UserResponse, UserRole } from '@/types/user';
import FarmerDashboard from '@/components/Dashboards/FarmerDashboard';
import OwnerDashboard from '@/components/Dashboards/OwnerDashboard';
import AdminDashboard from '@/components/Dashboards/AdminDashboard';

/**
 * Main Dashboard Entry Point
 * Handles user profile fetching and role-based conditional rendering.
 */
export default function DashboardPage() {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const response = await api.get<UserResponse>('/users/me');
        setUser(response.data);

      } catch (err: unknown) {
        console.error("Dashboard Auth Error:", err);
        setError("Unable to verify session. Please login again.");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  //#region Loading Message
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
        <p className="mt-4 text-gray-600 font-medium">Loading your profile...</p>
      </div>
    );
  }
  //#endregion

  //#region Error message for session recovery/refresh fails
  if (error || !user) {
    return (
      <div className="max-w-md mx-auto mt-10 p-6 bg-red-50 border border-red-200 rounded-xl text-center">
        <h2 className="text-red-800 font-bold mb-2">Session Expired</h2>
        <p className="text-red-600 text-sm mb-4">{error}</p>
        <a 
          href="/login" 
          className="inline-block bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
        >
          Return to Login
        </a>
      </div>
    );
  }
  //#endregion

   //* Renders the appropriate dashboard UI based on the user's role.
  switch (user.role) {
    case 'FARMER':
      return <FarmerDashboard user={user}/>
    
    case 'HARVESTER_OWNER':
      return <OwnerDashboard  user={user} />;
    
    case 'SYSTEM_ADMIN':
      return <AdminDashboard user={user} />;
    
    default:
      return (
        <div className="p-8 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg">
          <h3 className="font-bold">Access Restricted</h3>
          <p>The role {user.role} is not configured for this dashboard.</p>
        </div>
      );
  }
}