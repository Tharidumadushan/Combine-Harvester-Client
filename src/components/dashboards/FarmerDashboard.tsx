'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Map, Search, BookText, User,
  MapPin, LayoutGrid, CalendarDays, AlertTriangle,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import toast from 'react-hot-toast';

import WeatherWidget   from '../Widgets/weather';
import ActiveBookingCard from '../Widgets/ActiveBookingCard';
import FieldsSummary   from '../Widgets/FieldsSummary';
import NotificationsTile from '../Widgets/NotificationsTile';
import SectionHeader   from './Owner/SectionHeader';
import QuickActionTile from './Owner/QuickActionTile';
import StatTile        from './Owner/StatTile';

interface FarmerStats {
  totalFields:    number;
  totalAcres:     number;
  activeBookings: number;
  pendingBookings: number;
}

const DEFAULT_STATS: FarmerStats = {
  totalFields:    0,
  totalAcres:     0,
  activeBookings: 0,
  pendingBookings: 0,
};


const FarmerDashboard: React.FC = () => {
  const t  = useTranslations('dashboard');
  const tc = useTranslations('common');
  const router      = useRouter();
  const { user }    = useAuth();

  const [stats, setStats]     = useState<FarmerStats>(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);

  const firstName    = user?.UserProfile?.first_name ?? 'Farmer';
  const city         = user?.UserProfile?.city;
  const initials     = firstName.charAt(0).toUpperCase();

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? t('greeting_morning') :
    hour < 17 ? t('greeting_afternoon') :
                t('greeting_evening');

  // ── Fetch farmer dashboard stats ────────────────────────────────────────────
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get<{ data: FarmerStats }>('/widgetData/farmerdashboard');
        setStats(res.data.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="flex-grow p-4 md:p-6 bg-[url('/paddy-bg-soft2.jpeg')]">
      <div className="max-w-2xl mx-auto space-y-5">

        {/* ── Hero header ──────────────────────────────────────────────────── */}
        <div className="bg-[#3B6D11] rounded-2xl p-4 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[11px] text-[#EAF3DE]/65">{greeting},</p>
              <p className="font-serif text-xl text-[#EAF3DE] mt-0.5">{firstName}</p>
              {city && (
                <p className="flex items-center gap-1 text-[11px] text-[#EAF3DE]/50 mt-0.5">
                  <MapPin size={9} /> {city}
                </p>
              )}
            </div>
            <div className="w-11 h-11 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-base font-medium text-[#EAF3DE]">
              {initials}
            </div>
          </div>

          {/* Three key numbers */}
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: 'My fields',
                value: stats.totalFields.toString(),
                sub:   `${stats.totalAcres.toFixed(2)} acres`,
              },
              {
                label: 'Active bookings',
                value: stats.activeBookings.toString(),
                sub:   'confirmed',
              },
              {
                label: 'Pending',
                value: stats.pendingBookings.toString(),
                sub:   'awaiting approval',
              },
            ].map((tile) => (
              <div
                key={tile.label}
                className="bg-white/10 border border-white/15 rounded-xl px-2.5 py-2"
              >
                <p className="text-[9px] text-[#EAF3DE]/60 uppercase tracking-widest mb-1">
                  {tile.label}
                </p>
                <p className="text-sm font-medium text-[#EAF3DE] leading-tight">
                  {tile.value}
                </p>
                <p className="text-[9px] text-[#EAF3DE]/50 mt-0.5">{tile.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Field overview stats ──────────────────────────────────────────── */}
        <div>
          <SectionHeader title="Field overview" />
          <div className="grid grid-cols-4 gap-2">
            <StatTile
              iconBg="bg-[#EAF3DE]"
              icon={<Map size={14} className="text-[#3B6D11]" />}
              value={stats.totalFields}
              label="Fields"
            />
            <StatTile
              iconBg="bg-[#EAF3DE]"
              icon={<LayoutGrid size={14} className="text-[#3B6D11]" />}
              value={stats.totalAcres.toFixed(2)}
              label="Acres"
            />
            <StatTile
              iconBg="bg-blue-50"
              icon={<CalendarDays size={14} className="text-blue-600" />}
              value={stats.activeBookings}
              label="Bookings"
            />
            <StatTile
              iconBg="bg-amber-50"
              icon={<AlertTriangle size={14} className="text-amber-600" />}
              value={stats.pendingBookings}
              label="Pending"
            />
          </div>
        </div>

        {/* ── Upcoming schedule ─────────────────────────────────────────────── */}
        <div>
          <SectionHeader
            title="Upcoming schedule"
            action={{
              label:   'View all',
              onClick: () => router.push('/en/booking/mybookings'),
            }}
          />
          <ActiveBookingCard />
        </div>

        {/* ── Fields summary ────────────────────────────────────────────────── */}
        <div>
          <SectionHeader
            title="My fields"
            action={{
              label:   'Manage fields',
              onClick: () => router.push('/en/dashboard/fields'),
            }}
          />
          <FieldsSummary />
        </div>

        {/* ── Weather ───────────────────────────────────────────────────────── */}
        <div>
          <SectionHeader title="Field conditions" />
          <WeatherWidget />
        </div>

        {/* ── Notifications ─────────────────────────────────────────────────── */}
        <div>
          <SectionHeader title="Notifications" />
          <NotificationsTile />
        </div>

        {/* ── Quick actions ──────────────────────────────────────────────────── */}
        <div>
          <SectionHeader title="Quick actions" />
          <div className="grid grid-cols-2 gap-2">
            <QuickActionTile
              iconBg="bg-[#EAF3DE]"
              icon={<Map size={16} className="text-[#3B6D11]" />}
              label="My fields"
              sub="Draw & manage plots"
              onClick={() => router.push('/en/dashboard/fields')}
            />
            <QuickActionTile
              iconBg="bg-blue-50"
              icon={<Search size={16} className="text-blue-600" />}
              label="Find harvesters"
              sub="Browse & book machines"
              onClick={() => router.push('/en/booking')}
            />
            <QuickActionTile
              iconBg="bg-amber-50"
              icon={<BookText size={16} className="text-amber-700" />}
              label="My bookings"
              sub="Track & manage"
              onClick={() => router.push('/en/booking/mybookings')}
            />
            <QuickActionTile
              iconBg="bg-gray-100"
              icon={<User size={16} className="text-gray-500" />}
              label="Profile"
              sub="Account settings"
              onClick={() => router.push('/en/account/profile')}
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default FarmerDashboard;






// 'use client';

// import React from 'react';
// import { Search, Map, BookText } from 'lucide-react';
// import { useRouter } from 'next/navigation';
// import WeatherWidget from '../Widgets/weather';
// import ActiveBookingCard from '../Widgets/ActiveBookingCard';
// import FieldsSummary from '../Widgets/FieldsSummary';
// import NotificationsTile from '../Widgets/NotificationsTile';
// import { ActionTile } from '../Common/ActionTile';
// import { useAuth } from '@/context/AuthContext';

// const FarmerDashboard: React.FC = () => {
//   const router = useRouter();
//   const { user } = useAuth();
//   const city = user?.UserProfile?.city;

//   return (
//     <>
//       <div className='flex-grow p-4 md:p-8'>
//         <div className='max-w-7xl mx-auto '>
//           <div className='space-y-4' >
//             <h1 className="text-3xl font-bold tracking-tight">Farmer Dashboard</h1>

//             {/* Top Row Widgets */}
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
//               <WeatherWidget />
//               <ActiveBookingCard />
//               <FieldsSummary />
//               <NotificationsTile/>
//             </div>

//             <hr />
//             {/* Middle Row */}
//             <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
//               {/* 1. Field Management Tile */}
//               <ActionTile
//                 title="Field Management"
//                 description="Draw your field on Google Maps to calculate acreage and save GPS coordinates."
//                 icon={Map}
//                 colorClass="bg-green-100 text-green-700"
//                 onClick={() => router.push('/en/dashboard/fields')}
//               />

//               {/* 2. Harvester Search Tile */}
//               <ActionTile
//                 title="Find Harvesters"
//                 description="Filter by District and price to book a machine for your specific time slot."
//                 icon={Search}
//                 colorClass="bg-blue-100 text-blue-700"
//                 onClick={() => router.push('/en/booking')}
//               />

//               {/* 3. My Bookings Tile */}
//               <ActionTile
//                 title="My Bookings"
//                 description="Track status (Confirmed/Rejected) and manage your active schedule."
//                 icon={BookText}
//                 colorClass="bg-amber-100 text-amber-700"
//                 onClick={() => router.push('/en/booking/mybookings')}
//               />
//             </div>

//             {/* Bottom Row: News Widget */}
//             <div className="grid gap-4 grid-cols-1">
//               {/* <NewsWidget /> */}
//             </div>

//           </div>
//         </div>
//       </div>
//     </>
//   );


// };

// export default FarmerDashboard;