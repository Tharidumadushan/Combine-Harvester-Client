'use client';

import React, { useEffect, useState } from 'react';
import { UserResponse } from '@/types/userData';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import toast from 'react-hot-toast';
import TopWidgets from '../Admin/Dashbord/TopWidgets';
import BottomAdminPanel from '../Admin/Dashbord/BottomAdminPanel';
import AdminAlerts from '../Admin/Dashbord/AdminAlerts';
import AdminAnalytics from '../Admin/Dashbord/AdminAnalytics';
import AdminRecentUsers from '../Admin/Dashbord/AdminRecentUsers';
import SectionHeader from './Owner/SectionHeader';
import AdminGrowthChart from '../Admin/Dashbord/AdminGrowthChart';

interface AdminDashboardProps { user: UserResponse }

interface AdminStats {
  totalUsers: number;
  pendingAlerts: number;
  todayJobs: number;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0, pendingAlerts: 0, todayJobs: 0,
  });

  const firstName = user.UserProfile.first_name;
  const initials = firstName?.charAt(0).toUpperCase() ?? 'A';

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/widgetData/admindashboard');
        setStats(res.data);
      } catch {
        toast.error('Failed to load dashboard stats');
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="">
      <div className="flex-grow p-4 md:p-6 ">
        <div className="max-w-7xl mx-auto space-y-5">

          {/* ── Hero header ──────────────────────────────────────────────────── */}
          <div className="bg-gradient-to-r from-[#2d5a1b] to-[#3B6D11] rounded-2xl px-6 py-5 flex items-center justify-between relative overflow-hidden shadow-md">
            <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/5 rounded-full pointer-events-none" />

            <div className="relative z-10">
              <p className="text-[14px] text-[#EAF3DE]/60 uppercase tracking-widest">
                System administrator
              </p>
              <p className="font-serif text-2xl text-[#EAF3DE] mt-1">
                Admin portal
              </p>
              <p className="text-[12px] text-[#EAF3DE]/50 mt-1">
                Welcome back, {firstName} · Aswenna Control Panel
              </p>
            </div>

            <div className="flex items-center gap-4 relative z-10">
              {/* Hero stat pills */}
              {/* <div className="hidden md:flex gap-2">
              {[
                { val: stats.totalUsers.toString(),    label: 'Total users'   },
                { val: stats.pendingAlerts.toString(), label: 'Alerts'        },
                { val: stats.todayJobs.toString(),     label: 'Today jobs'    },
              ].map((s) => (
                <div
                  key={s.label}
                  className="bg-white/10 border border-white/15 rounded-xl px-4 py-2 text-center"
                >
                  <p className="font-serif text-xl text-[#EAF3DE] leading-none">{s.val}</p>
                  <p className="text-[9px] text-[#EAF3DE]/55 mt-1.5 uppercase tracking-widest">
                    {s.label}
                  </p>
                </div>
              ))}
            </div> */}

              <div className="w-11 h-11 rounded-full bg-white/15 border border-white/25 flex items-center justify-center font-serif text-lg text-[#EAF3DE]">
                {initials}
              </div>
            </div>
          </div>

          {/* ── Live stats ────────────────────────────────────────────────────── */}
          <div>
            <SectionHeader
              title="Live system stats"
              action={{ label: 'Refresh', onClick: () => window.location.reload() }}
            />
            <TopWidgets />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Platform Overview */}
            <div className="lg:col-span-1">
              <SectionHeader title="Platform overview" />
              <AdminAnalytics />
            </div>
            {/* Platform Growth */}
            <div className="lg:col-span-2">
              <SectionHeader title="Platform growth" />
              <AdminGrowthChart />
            </div>
          </div>

          {/* <SectionHeader
              title="Recent signups"
              action={{ label: 'View all', onClick: () => router.push('/en/admin/userList') }}
            /> */}
          {/* <AdminRecentUsers /> */}

          <div>
            {/* Left — management actions + alerts */}
            <div className="lg:col-span-2 space-y-5">
              <div>
                <SectionHeader title="Management" />
                <BottomAdminPanel />
              </div>
              <div>
                <SectionHeader title="Pending alerts" />
                <AdminAlerts />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;