'use client';

import React from 'react';
import { UserResponse } from '@/types/user';
import { 
  MapPin, 
  Calendar, 
  PlusCircle, 
  Search, 
  History, 
  Info 
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import WeatherWidget from '../Widgets/weather';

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
    <div className='space-y-6'>
      <h1 className="text-3xl font-bold tracking-tight">Farmer Dashboard</h1>

      {/* Top Row Widgets */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <WeatherWidget city="Colombo" temperature={29} condition="Partly Cloudy" iconUrl="https://openweathermap.org/img/wn/03d@2x.png" />
        <WeatherWidget city="Colombo" temperature={29} condition="Partly Cloudy" iconUrl="https://openweathermap.org/img/wn/03d@2x.png" />
        <WeatherWidget city="Colombo" temperature={29} condition="Partly Cloudy" iconUrl="https://openweathermap.org/img/wn/03d@2x.png" />
        <WeatherWidget city="Colombo" temperature={29} condition="Partly Cloudy" iconUrl="https://openweathermap.org/img/wn/03d@2x.png" />
      </div>

      <hr />
      {/* Middle Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      </div>

      {/* Bottom Row: News Widget */}
            <div className="grid gap-4 grid-cols-1">
                {/* <NewsWidget /> */}
            </div>

    </div>
    </>
  );

  
  // return (
  //   <div className="space-y-6">
  //     {/* Header Section */}
  //     <section>
  //       <h1 className="text-2xl font-bold text-gray-900">
  //         Ayubowan, {user.UserProfile.first_name}!
  //       </h1>
  //       <p className="text-gray-500 text-sm">
  //         Manage your paddy fields and schedule harvesting sessions. 
  //       </p>
  //     </section>

  //     {/* Quick Action Tiles */}
  //     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  //       {farmerActions.map((action) => (
  //         <button
  //           key={action.title}
  //           onClick={() => router.push(action.link)}
  //           className="flex items-center p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md hover:border-green-500 transition-all text-left group"
  //         >
  //           <div className={`p-3 rounded-xl ${action.color} group-hover:scale-110 transition-transform`}>
  //             {action.icon}
  //           </div>
  //           <div className="ml-4">
  //             <h3 className="text-lg font-bold text-gray-900">{action.title}</h3>
  //             <p className="text-xs text-gray-500 mt-1 leading-tight">
  //               {action.description}
  //             </p>
  //           </div>
  //         </button>
  //       ))}
  //     </div>

  //     {/* Seasonal Alert Info Card */}
  //     <div className="bg-green-700 text-white rounded-2xl p-6 shadow-lg overflow-hidden relative">
  //       <div className="relative z-10">
  //         <div className="flex items-center gap-2 mb-2">
  //           <Info className="w-5 h-5" />
  //           <span className="text-xs font-bold uppercase tracking-wider">Seasonal Update</span>
  //         </div>
  //         <h2 className="text-xl font-bold mb-1">Maha Season is approaching!</h2>
  //         <p className="text-green-100 text-sm opacity-90">
  //           Machine availability is filling up fast. Map your fields now to secure your 
  //           preferred harvesting window. [cite: 724, 785]
  //         </p>
  //         <button 
  //           onClick={() => router.push('/dashboard/fields')}
  //           className="mt-4 bg-white text-green-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-50 transition"
  //         >
  //           Start Mapping
  //         </button>
  //       </div>
  //       {/* Decorative background element */}
  //       <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-green-600 rounded-full opacity-20"></div>
  //     </div>

  //     {/* Recent Activity Mini-Section */}
  //     <section>
  //       <div className="flex justify-between items-center mb-4">
  //         <h2 className="text-lg font-bold text-gray-900">Recently Booked</h2>
  //         <button 
  //           onClick={() => router.push('/dashboard/history')}
  //           className="text-sm text-green-700 font-medium hover:underline"
  //         >
  //           View All
  //         </button>
  //       </div>
  //       <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
  //         <div className="p-4 border-b border-gray-50 flex justify-between items-center">
  //           <div>
  //             <p className="text-sm font-bold text-gray-900">Kubota DC-70</p>
  //             <p className="text-xs text-gray-500">Scheduled: 2025-11-21 [cite: 321]</p>
  //           </div>
  //           <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-bold uppercase">
  //             Confirmed [cite: 367]
  //           </span>
  //         </div>
  //         {/* If no data exists yet, show a placeholder */}
  //         <div className="p-8 text-center">
  //           <p className="text-gray-400 text-sm">No other recent activity to show.</p>
  //         </div>
  //       </div>
  //     </section>
  //   </div>
  // );

};

export default FarmerDashboard;