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
import WeatherWidget from '../Widgets/weather';
import ActiveBookingCard from '../Widgets/ActiveBookingCard';
import NotificationsTile from '../Widgets/NotificationsTile';
import HarvesterRequests from '../Farmer/HRequests';

interface OwnerDashboardProps {
  user: UserResponse;
}

const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ user }) => {
  const router = useRouter();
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

            {/* Top Row Widgets */}
            <div className="grid  gap-4 md:grid-cols-2 lg:grid-cols-3">
              <WeatherWidget />
              <ActiveBookingCard  />
              <NotificationsTile  />
            </div>

            {/* Middle Row */}
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-2">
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
                onClick={() => router.push('/en/booking/mybookings')}
              />
            </div>



            {/* Pending Bookings Table (Preview) */}
            {/* <section>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-900">Recent Requests</h2>
                <button
                  onClick={() => router.push('/dashboard/requests')}
                  className="text-sm text-green-700 font-medium hover:underline"
                >
                  View All Requests
                </button>
              </div>
              <HarvesterRequests/>
            </section> */}
          </div>
        </div>
      </div>

    </>
  );
};

export default OwnerDashboard;