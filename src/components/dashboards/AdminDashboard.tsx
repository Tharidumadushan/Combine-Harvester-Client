'use client';

import React from 'react';
import { UserResponse } from '@/types/userData';
import {Users,ShieldAlert, Map as MapIcon, BookText, Search,Map} from 'lucide-react';
import { ActionTile } from '../Common/ActionTile';
import { useRouter } from 'next/navigation';
import TopWidgets from '../Admin/TopWidgets';
import ActionTiles from '../Admin/ActionTiles';
import BottomAdminPanel from '../Admin/BottomAdminPanel';

interface AdminDashboardProps {
  user: UserResponse;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const router = useRouter();

  // User info widget that show the user information farmer, owner count +++
  // Bookings summery for this month total bookings, cancellation, rejected, compleated,
  // Field Data how many fields are going to cut, how many have completed, howmany area coverd and estimated harvest
  // 

  return (
    <>
      <div className='flex-grow p-4 md:p-8'>
        <div className='max-w-7xl mx-auto '>
          <div className='space-y-4' >

            {/* Welcome Banner */}
            <section>
              <h1 className="text-2xl font-bold text-gray-900">
                System Administrator Control Panel
              </h1>
              <p className="text-gray-500">
                Welcome back, {user.UserProfile.first_name}. You have full access to global configurations.
              </p>
            </section>

            {/* Show top Widget List */}
            <TopWidgets />

            {/* Show Middle Action List */}
            <ActionTiles />

            <hr />
            {/* Middle Row */}
            <BottomAdminPanel />

            {/* Dispute / Urgent Section */}
            <section className="bg-amber-50 border border-amber-200 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <ShieldAlert className="w-5 h-5 text-amber-600" />
                <h2 className="text-lg font-semibold text-amber-900">Pending System Alerts</h2>
              </div>
              <div className="bg-white rounded-lg border border-amber-100 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-sm">
                    <tr>
                      <td className="px-6 py-4 font-medium text-gray-900">Booking Dispute #402</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs">Awaiting Review</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-green-700 hover:underline font-medium">Resolve</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

          </div>
        </div>
      </div>
    </>
  );


};

export default AdminDashboard;