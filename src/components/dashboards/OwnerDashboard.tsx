'use client';

import React, { useEffect, useState } from 'react';
import { UserResponse } from '@/types/userData';
import { Truck, BookText, Calendar, User, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import WeatherWidget from '../Widgets/weather';
import HarvesterRequests from '../Farmer/HRequests';
import SectionHeader from './Owner/SectionHeader';
import QuickActionTile from './Owner/QuickActionTile';
import StatTile from './Owner/StatTile';
import ActiveBookingCard from '../Widgets/ActiveBookingCard';
import api from '@/services/api';
import toast from 'react-hot-toast';

export interface OwnerDashboardProps {
  user: UserResponse;
}


// ─── Main dashboard ───────────────────────────────────────────────────────────

const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ user }) => {
  const router = useRouter();
  const firstName = user.UserProfile.first_name;
  const businessName = user.UserProfile.business_name || 'My Machinery';
  const initials = firstName?.charAt(0).toUpperCase() ?? 'O';
  const statss = {
    earningsToday: 0,
    earningsMonth: 0,
    jobsMonth: 0,
    pendingRequests: 0,
    totalHarvesters: 0,
    activeHarvesters: 0,
    inUseHarvesters: 0,
  };

  const [stats, setStats] = useState(statss);

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchBookings = async () => {
    try {
      const res = await api.get("/widgetData/ownerdashboard");
      setStats(res.data.data);
      console.log(res)
    } catch {
      toast.error("Failed to load Dashbord data");
    } finally {
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  // Hour-based greeting — avoids hydration mismatch by being deterministic per render
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' :
      hour < 17 ? 'Good afternoon' :
        'Good evening';

  return (
    <div className="flex-grow p-4 md:p-6 bg-[url('/paddy-bg-soft2.jpeg')]">
      <div className="max-w-2xl mx-auto space-y-5">

        {/* ── Header card with earnings summary ─────────────────────────────── */}
        <div className="bg-[#3B6D11] rounded-2xl p-4 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[11px] text-[#EAF3DE]/65">{greeting},</p>
              <p className="font-serif text-xl text-[#EAF3DE] mt-0.5">{firstName}</p>
              <p className="text-[11px] text-[#EAF3DE]/50 mt-0.5">{businessName}</p>
            </div>
            {/* Avatar with owner's initial */}
            <div className="w-11 h-11 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-base font-medium text-[#EAF3DE]">
              {initials}
            </div>
          </div>

          {/* Earnings tiles — three key numbers at a glance */}
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: "Today",
                value: `LKR ${stats.earningsToday.toLocaleString("en-LK")}`,
                sub: "earnings",
              },
              {
                label: "This month",
                value: `LKR ${(stats.earningsMonth / 1000).toFixed(0)}`,
                sub: `${stats.jobsMonth} jobs`,
              },
              {
                label: "Pending",
                value: stats.pendingRequests.toString(),
                sub: "requests",
              },
            ].map((tile) => (
              <div
                key={tile.label}
                className="bg-white/10 border border-white/15 rounded-xl px-2.5 py-2"
              >
                <p className="text-[9px] text-[#EAF3DE]/60 uppercase tracking-widest mb-1">
                  {tile.label}
                </p>
                <p className="text-sm font-medium text-[#EAF3DE] leading-tight">{tile.value}</p>
                <p className="text-[9px] text-[#EAF3DE]/50 mt-0.5">{tile.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Fleet overview stats ───────────────────────────────────────────── */}
        <div>
          <SectionHeader title="Fleet overview" />
          <div className="grid grid-cols-4 gap-2">
            <StatTile
              iconBg="bg-[#EAF3DE]"
              icon={<Truck size={14} className="text-[#3B6D11]" />}
              value={stats.totalHarvesters}
              label="Total"
            />
            <StatTile
              iconBg="bg-[#EAF3DE]"
              icon={<CheckCircle2 size={14} className="text-[#3B6D11]" />}
              value={stats.activeHarvesters}
              label="Active"
            />
            <StatTile
              iconBg="bg-blue-50"
              icon={<Clock size={14} className="text-blue-600" />}
              value={stats.inUseHarvesters}
              label="In use"
            />
            <StatTile
              iconBg="bg-amber-50"
              icon={<AlertTriangle size={14} className="text-amber-600" />}
              value={stats.pendingRequests}
              label="Requests"
            />
          </div>
        </div>

        {/* ── Pending booking requests ───────────────────────────────────────── */}
        {/*
         * HarvesterRequests already fetches and renders request cards.
         * Wrap it with a labelled section and a "View all" shortcut.
         */}
        <div>
          <SectionHeader
            title="Pending requests"
            action={{
              label: "View all",
              onClick: () => router.push('/en/booking/mybookings'),
            }}
          />
          {/* HarvesterRequests renders the inline accept/reject cards */}
          <HarvesterRequests />
        </div>

        {/* ── Today's schedule ──────────────────────────────────────────────── */}
        <div>
          <SectionHeader
            title="Today's schedule"
            action={{
              label: "Full calendar",
              onClick: () => router.push('/en/booking/mybookings'),
            }}
          />

          <ActiveBookingCard />

        </div>

        {/* ── Weather / field conditions ─────────────────────────────────────── */}
        <div>
          <SectionHeader title="Field conditions" />
          {/* WeatherWidget uses the owner's location to show whether conditions*/}
          <WeatherWidget />
        </div>

        {/* ── Quick actions grid ─────────────────────────────────────────────── */}
        <div>
          <SectionHeader title="Quick actions" />
          <div className="grid grid-cols-2 gap-2">
            <QuickActionTile
              iconBg="bg-[#EAF3DE]"
              icon={<Truck size={16} className="text-[#3B6D11]" />}
              label="My harvesters"
              sub="Manage fleet"
              onClick={() => router.push('/en/dashboard/harvesters')}
            />
            <QuickActionTile
              iconBg="bg-amber-50"
              icon={<BookText size={16} className="text-amber-700" />}
              label="All bookings"
              sub="View history"
              onClick={() => router.push('/en/booking/mybookings')}
            />
            <QuickActionTile
              iconBg="bg-blue-50"
              icon={<Calendar size={16} className="text-blue-600" />}
              label="Availability"
              sub="Update schedule"
              onClick={() => router.push('/en/dashboard/harvesters/availability')}
            />
            <QuickActionTile
              iconBg="bg-gray-100"
              icon={<User size={16} className="text-gray-500" />}
              label="Profile"
              sub="Business settings"
              onClick={() => router.push('/en/profile')}
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default OwnerDashboard;




// 'use client';

// import React from 'react';
// import { UserResponse } from '@/types/userData';
// import {
//   Truck,
//   Clock,
//   DollarSign,
//   CheckCircle,
//   XCircle,
//   TrendingUp,
//   Settings,
//   Search,
//   BookText,
//   Map
// } from 'lucide-react';
// import { useRouter } from 'next/navigation';
// import Header from '../Common/Header';
// import { ActionTile } from '../Common/ActionTile';
// import WeatherWidget from '../Widgets/weather';
// import ActiveBookingCard from '../Widgets/ActiveBookingCard';
// import NotificationsTile from '../Widgets/NotificationsTile';
// import HarvesterRequests from '../Farmer/HRequests';

// interface OwnerDashboardProps {
//   user: UserResponse;
// }

// const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ user }) => {
//   const router = useRouter();
//   return (
//     <>
//       <div className='flex-grow p-4 md:p-8'>
//         <div className='max-w-7xl mx-auto'>

//           <div className="space-y-8">
//             {/* Header Section */}
//             <section>
//               <h1 className="text-2xl font-bold text-gray-900">
//                 Owner Portal: {user.UserProfile.business_name || 'My Machinery'}
//               </h1>
//               <p className="text-gray-500 text-sm">
//                 Welcome, {user.UserProfile.first_name}. Manage your fleet and service requests.
//               </p>
//             </section>

//             {/* Top Row Widgets */}
//             <div className="grid  gap-4 md:grid-cols-2 lg:grid-cols-3">
//               <WeatherWidget />
//               <ActiveBookingCard  />
//               <NotificationsTile  />
//             </div>

//             {/* Middle Row */}
//             <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-2">
//               {/* 1. Field Management Tile */}
//               <ActionTile
//                 title="Harvester Management"
//                 description="Add Edite and delete your machine details and status"
//                 icon={Map}
//                 colorClass="bg-green-100 text-green-700"
//                 onClick={() => router.push('/en/dashboard/harvesters')}
//               />

//               {/* 3. My Bookings Tile */}
//               <ActionTile
//                 title="Manage Bookings"
//                 description="Track status (Confirmed/Rejected) and manage your active schedule."
//                 icon={BookText}
//                 colorClass="bg-amber-100 text-amber-700"
//                 onClick={() => router.push('/en/booking/mybookings')}
//               />
//             </div>



//             {/* Pending Bookings Table (Preview) */}
//             {/* <section>
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-lg font-bold text-gray-900">Recent Requests</h2>
//                 <button
//                   onClick={() => router.push('/dashboard/requests')}
//                   className="text-sm text-green-700 font-medium hover:underline"
//                 >
//                   View All Requests
//                 </button>
//               </div>
//               <HarvesterRequests/>
//             </section> */}
//           </div>
//         </div>
//       </div>

//     </>
//   );
// };

// export default OwnerDashboard;