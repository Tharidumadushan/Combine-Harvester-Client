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
  Settings 
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Header from '../Common/Header';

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
    <Header user={user}/>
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

      {/* Summary Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase">Active Machines</p>
          <p className="text-xl font-bold text-gray-900">02</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase">Pending Requests</p>
          <p className="text-xl font-bold text-amber-600">05</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase">Monthly Revenue</p>
          <p className="text-xl font-bold text-green-700">LKR 45,000</p>
        </div>
      </div>

      {/* Quick Action Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ownerActions.map((action) => (
          <button
            key={action.title}
            onClick={() => router.push(action.link)}
            className="flex items-start p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md hover:border-green-500 transition-all text-left group"
          >
            <div className={`p-3 rounded-xl ${action.color} group-hover:scale-105 transition-transform`}>
              {action.icon}
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-green-700">
                {action.title}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {action.description}
              </p>
            </div>
          </button>
        ))}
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