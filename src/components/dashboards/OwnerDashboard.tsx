'use client';

import React from 'react';
import { UserResponse } from '@/types/userData';
import { 
  Truck, 
  Clock, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  Settings, 
  Search,
  BookText,
  Map
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Header from '../Common/Header';
import { ActionTile } from '../Common/ActionTile';

interface OwnerDashboardProps {
  user: UserResponse;
}

const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ user }) => {
  const router = useRouter();

  const ownerActions = [
    {
      title: 'Manage Harvesters',
      description: 'Register and list your machines with capacity and details.',
      icon: <Truck className="w-6 h-6 text-green-600" />,
      link: '/dashboard/harvesters',
      color: 'bg-green-50',
    },
    {
      title: 'Availability & Pricing',
      description: 'Set hourly or per-acre rates and manage working schedules.',
      icon: <Clock className="w-6 h-6 text-blue-600" />,
      link: '/dashboard/availability',
      color: 'bg-blue-50',
    },
    {
      title: 'Booking Requests',
      description: 'Review, accept, or reject incoming requests from farmers.',
      icon: <CheckCircle className="w-6 h-6 text-amber-600" />,
      link: '/dashboard/requests',
      color: 'bg-amber-50',
    },
    {
      title: 'Earnings & Analytics',
      description: 'View seasonal demand trends and financial performance.',
      icon: <TrendingUp className="w-6 h-6 text-purple-600" />,
      link: '/dashboard/analytics',
      color: 'bg-purple-50',
    },
  ];

  return (
    <>
    <div className='flex-grow p-4 md:p-8'>
      <div className='max-w-7xl mx-auto'>
        
      <div className="space-y-8">
      {/* Header Section */}
      <section>
        <h1 className="text-2xl font-bold text-gray-900">
          Owner Portal: {user.UserProfile.business_name || 'My Machinery'}
        </h1>
        <p className="text-gray-500 text-sm">
          Welcome, {user.UserProfile.first_name}. Manage your fleet and service requests.
        </p>
      </section>

      {/* Middle Row */}
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* 1. Field Management Tile */}
              <ActionTile
                title="Harvester Management"
                description="Add Edite and delete your machine details and status"
                icon={Map}
                colorClass="bg-green-100 text-green-700"
                onClick={() => router.push('/en/dashboard/harvesters')}
              />

              {/* 3. My Bookings Tile */}
              <ActionTile
                title="Manage Bookings"
                description="Track status (Confirmed/Rejected) and manage your active schedule."
                icon={BookText}
                colorClass="bg-amber-100 text-amber-700"
                onClick={() => router.push('/dashboard/bookings')}
              />
            </div>

      

      {/* Pending Bookings Table (Preview) */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-900">Recent Requests</h2>
          <button 
            onClick={() => router.push('/dashboard/requests')}
            className="text-sm text-green-700 font-medium hover:underline"
          >
            View All Requests
          </button>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="text-sm font-bold text-gray-900">Farmer: Jane Doe</p>
              <p className="text-xs text-gray-500">Field: North Field (2.5 Acres)</p>
            </div>
            <div className="flex gap-2">
              <button className="flex items-center gap-1 bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-green-800 transition">
                <CheckCircle className="w-3 h-3" /> Accept
              </button>
              <button className="flex items-center gap-1 bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-50 transition">
                <XCircle className="w-3 h-3" /> Reject
              </button>
            </div>
          </div>
          <div className="p-6 text-center text-gray-400 text-sm italic">
            No other pending requests.
          </div>
        </div>
      </section>
    </div>
      </div>
    </div>
    
    </>
  );
};

export default OwnerDashboard;