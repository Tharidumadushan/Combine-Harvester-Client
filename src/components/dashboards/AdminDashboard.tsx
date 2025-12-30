'use client';

import React from 'react';
import { UserResponse } from '@/types/userData';
import { 
  Users, 
  Activity, 
  ShieldAlert, 
  Settings, 
  Database, 
  Map as MapIcon 
} from 'lucide-react';
import { redirect } from 'next/navigation';

interface AdminDashboardProps {
  user: UserResponse;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  // Stats for the overview section
  console.log(user);
  const stats = [
    { label: 'Active Farmers', value: '1,240', icon: Users, color: 'text-blue-600' },
    { label: 'Harvester Owners', value: '85', icon: Database, color: 'text-green-600' },
    { label: 'System Uptime', value: '99.9%', icon: Activity, color: 'text-purple-600' },
    { label: 'Pending Disputes', value: '3', icon: ShieldAlert, color: 'text-red-600' },
  ];

  const adminActions = [
    {
      title: 'User Management',
      description: 'Manage harvester owner and farmer registrations.',
      icon: <Users className="w-6 h-6 text-blue-600" />,
      link: '/admin/users',
    },
    {
      title: 'System Configurations',
      description: 'Pricing policies, regional settings, and language packs.',
      icon: <Settings className="w-6 h-6 text-gray-600" />,
      link: '/admin/settings',
    },
    {
      title: 'Regional Activity',
      description: 'Monitor machine activity across Maha and Yala zones.',
      icon: <MapIcon className="w-6 h-6 text-green-600" />,
      link: '/admin/map-stats',
    },
    {
      title: 'Health & Logs',
      description: 'Monitor backend stability, backups, and error logs.',
      icon: <Activity className="w-6 h-6 text-purple-600" />,
      link: '/admin/logs',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section>
        <h1 className="text-2xl font-bold text-gray-900">
          System Administrator Control Panel
        </h1>
        <p className="text-gray-500">
          Welcome back, {user.UserProfile.first_name}. You have full access to global configurations.
        </p>
      </section>

      {/* Stats Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                Live
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Admin Action Tiles */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Core Management</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {adminActions.map((action) => (
            <button
              key={action.title}
              onClick={() => console.log(`Navigating to ${action.link}`)}
              className="flex items-start p-6 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:border-green-500 transition-all text-left group"
            >
              <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-green-50 transition-colors">
                {action.icon}
              </div>
              <div className="ml-4">
                <h3 className="text-md font-bold text-gray-900 group-hover:text-green-700">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {action.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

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

      <section>
        <button>Farmer</button>
        <button>Machine Owner</button>
      </section>
    </div>
  );
};

export default AdminDashboard;