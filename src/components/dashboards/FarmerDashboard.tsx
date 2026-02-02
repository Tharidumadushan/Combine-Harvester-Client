'use client';

import React from 'react';
import { UserResponse } from '@/types/userData';
import { Search, Map, BookText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import WeatherWidget from '../Widgets/weather';
import ActiveBookingCard from '../Widgets/ActiveBookingCard';
import FieldsSummary from '../Widgets/FieldsSummary';
import NotificationsTile from '../Widgets/NotificationsTile';
import { ActionTile } from '../Common/ActionTile';

interface FarmerDashboardProps {
  user: UserResponse;
}

const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ user }) => {
  const router = useRouter();
  //flex-grow bg-slate-50 p-4 md:p-8
  //max-w-7xl mx-auto

  return (
    <>
      <div className='flex-grow bg-slate-50 p-4 md:p-8 bg-[url("/paddy-bg-soft.jpeg")]'>
        <div className='max-w-7xl mx-auto '>
          <div className='space-y-6' >
            <h1 className="text-3xl font-bold tracking-tight">Farmer Dashboard</h1>

            {/* Top Row Widgets */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <WeatherWidget city="Colombo" temperature={29} condition="Partly Cloudy" iconUrl="https://openweathermap.org/img/wn/03d@2x.png" />
              <ActiveBookingCard user={user} />
              <FieldsSummary />
              <NotificationsTile user={user} />
            </div>

            <hr />
            {/* Middle Row */}
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* 1. Field Management Tile */}
              <ActionTile
                title="Field Management"
                description="Draw your field on Google Maps to calculate acreage and save GPS coordinates."
                icon={Map}
                colorClass="bg-green-100 text-green-700"
                onClick={() => router.push('/en/dashboard/fields')}
              />

              {/* 2. Harvester Search Tile */}
              <ActionTile
                title="Find Harvesters"
                description="Filter by District and price to book a machine for your specific time slot."
                icon={Search}
                colorClass="bg-blue-100 text-blue-700"
                onClick={() => router.push('/dashboard/search')}
              />

              {/* 3. My Bookings Tile */}
              <ActionTile
                title="My Bookings"
                description="Track status (Confirmed/Rejected) and manage your active schedule."
                icon={BookText}
                colorClass="bg-amber-100 text-amber-700"
                onClick={() => router.push('/dashboard/bookings')}
              />
            </div>

            {/* Bottom Row: News Widget */}
            <div className="grid gap-4 grid-cols-1">
              {/* <NewsWidget /> */}
            </div>

          </div>
        </div>
      </div>
    </>
  );


};

export default FarmerDashboard;