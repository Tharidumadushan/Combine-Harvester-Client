'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import ChartCard from '../charts/ChartCard';
import CustomLineChart from '../charts/CustomLineChart';
import CustomBarChart from '../charts/CustomBarChart';
import CustomPieChart from '../charts/CustomPieChart';
import { Loader2, AlertCircle } from 'lucide-react';

const BookingsRevenue: React.FC = () => {
  const [bookingTrends, setBookingTrends] = useState<never[]>([]);
  const [revenueTrends, setRevenueTrends] = useState<unknown[]>([]);
  const [bookingSummary, setBookingSummary] = useState<unknown[]>([]);
  const [timeDemand, setTimeDemand] = useState<unknown[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch all required APIs in parallel
   */
  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        bookingRes,
        revenueRes,
        summaryRes,
        demandRes
      ] = await Promise.all([
        api.get('/reports/booking-trends'),
        api.get('/reports/revenue-trends'),
        api.get('/reports/booking-summary'),
        api.get('/reports/time-demand')
      ]);

      setBookingTrends(bookingRes.data);
      setRevenueTrends(revenueRes.data);

      // Transform summary for pie chart
      const pieData = summaryRes.data.map((item: unknown) => ({
        name: "Confirmed", //item.booking_status,
        value: 20 //Number(item.total)
      }));

      setBookingSummary(pieData);
      setTimeDemand(demandRes.data);

    } catch (err) {
      setError('Failed to load booking & revenue data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Loading State
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-500">
        <Loader2 className="animate-spin" size={18} />
        Loading booking & revenue...
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="flex items-center gap-2 text-red-500">
        <AlertCircle size={18} />
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4 glass-widget p-6">
      <h2 className="text-lg font-semibold text-gray-700">
        Bookings & Revenue
      </h2>

      {/* Top Row - Line Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Booking Trends">
          <CustomLineChart
            data={bookingTrends}
            dataKey="total_bookings"
          />
        </ChartCard>

        <ChartCard title="Revenue Trends">
          <CustomLineChart
            data={revenueTrends}
            dataKey="daily_revenue"
          />
        </ChartCard>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Booking Status">
          <CustomPieChart
            data={bookingSummary}
            dataKey="value"
            nameKey="name"
          />
        </ChartCard>

        <ChartCard title="Bookings by Time">
          <CustomBarChart
            data={timeDemand}
            xKey="hour"
            yKey="total_bookings"
          />
        </ChartCard>

        <ChartCard title="Bookings by Time (Alt View)">
          <CustomBarChart
            data={timeDemand}
            xKey="hour"
            yKey="total_bookings"
          />
        </ChartCard>
      </div>
    </div>
  );
};

export default BookingsRevenue;