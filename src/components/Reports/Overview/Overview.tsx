'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import {
  CalendarCheck,
  CheckCircle,
  DollarSign,
  Users,
  Tractor,
  Loader2,
  AlertCircle
} from 'lucide-react';
import KpiCard from './KpiCard';

interface DashboardSummary {
  total_bookings: number;
  completed_bookings: number;
  total_revenue: number;
  total_users: number;
  total_harvesters: number;
}

const Overview: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    try {
      setLoading(true);

      const response = await api.get<DashboardSummary>(
        '/reports/dashboard-summary'
      );

      setData(response.data);
    } catch (err) {
      setError('Failed to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  // 🔄 Loading State
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-500">
        <Loader2 className="animate-spin" size={18} />
        Loading overview...
      </div>
    );
  }

  // ❌ Error State
  if (error || !data) {
    return (
      <div className="flex items-center gap-2 text-red-500">
        <AlertCircle size={18} />
        {error || 'No data available'}
      </div>
    );
  }

  // ✅ UI
  return (
    <div className="space-y-4 glass-widget p-5">
      {/* Section Title */}
      <h2 className="text-lg glass-widget font-semibold  text-gray-700 bg-white-50 p-4">Overview</h2>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 ">
        <KpiCard
          title="Total Bookings"
          value={data.total_bookings}
          icon={CalendarCheck}
        />

        <KpiCard
          title="Completed Bookings"
          value={data.completed_bookings}
          icon={CheckCircle}
          color="text-green-600"
        />

        <KpiCard
          title="Total Revenue"
          value={`LKR ${data.total_revenue}`}
          icon={DollarSign}
          color="text-emerald-600"
        />

        <KpiCard
          title="Total Users"
          value={data.total_users}
          icon={Users}
          color="text-indigo-600"
        />

        <KpiCard
          title="Total Harvesters"
          value={data.total_harvesters}
          icon={Tractor}
          color="text-orange-600"
        />
      </div>
    </div>
  );
};

export default Overview;