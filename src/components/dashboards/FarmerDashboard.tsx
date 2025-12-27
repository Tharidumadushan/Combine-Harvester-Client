'use client';

import React from 'react';
import { UserResponse } from '@/types/user';
import { MapPin,Calendar,Search,History,Info,Map,BookText} from 'lucide-react';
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

  const farmerActions = [
    {
      title: 'My Fields',
      description: 'View or draw new paddy fields on the map for area calculation.',
      icon: <MapPin className="w-6 h-6 text-green-600" />,
      link: '/dashboard/fields',
      color: 'bg-green-50',
    },
    {
      title: 'Book a Harvester',
      description: 'Search for available machines and check real-time pricing.',
      icon: <Search className="w-6 h-6 text-blue-600" />,
      link: '/dashboard/book',
      color: 'bg-blue-50',
    },
    {
      title: 'Active Bookings',
      description: 'Track, reschedule, or cancel your current harvester requests.',
      icon: <Calendar className="w-6 h-6 text-amber-600" />,
      link: '/dashboard/bookings',
      color: 'bg-amber-50',
    },
    {
      title: 'History',
      description: 'View past harvests, receipts, and leave service feedback.',
      icon: <History className="w-6 h-6 text-gray-600" />,
      link: '/dashboard/history',
      color: 'bg-gray-50',
    },
  ];


  return(
    <>
    <div className='space-y-6' >
      <h1 className="text-3xl font-bold tracking-tight">Farmer Dashboard</h1>

      {/* Top Row Widgets */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <WeatherWidget city="Colombo" temperature={29} condition="Partly Cloudy" iconUrl="https://openweathermap.org/img/wn/03d@2x.png" />
        <ActiveBookingCard user={user}/>
        <FieldsSummary user={user}/>
        <NotificationsTile user={user}/>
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
        onClick={() => router.push('/dashboard/fields')}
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
    </>
  );


};

export default FarmerDashboard;