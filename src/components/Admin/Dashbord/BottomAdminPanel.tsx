'use client';

import { useRouter } from 'next/navigation';
import {
  Users, Map, Tractor, BookText,
  Image, BarChart2, Settings,
} from 'lucide-react';

interface ManagementAction {
  label:   string;
  sub:     string;
  icon:    React.ElementType;
  iconBg:  string;
  iconColor: string;
  href:    string;
}

const ACTIONS: ManagementAction[] = [
  {
    label: 'User management',     sub: 'View & manage all users',
    icon: Users,  iconBg: 'bg-[#EAF3DE]', iconColor: 'text-[#3B6D11]',
    href: '/en/admin/UserManagement',
  },
  {
    label: 'Harvester management', sub: 'Fleet overview & control',
    icon: Tractor, iconBg: 'bg-blue-50', iconColor: 'text-blue-600',
    href: '/en/admin/harvesterList',
  },
  {
    label: 'Field management',     sub: 'All registered paddy fields',
    icon: Map,    iconBg: 'bg-[#EAF3DE]', iconColor: 'text-[#3B6D11]',
    href: '/en/admin/FieldList',
  },
  {
    label: 'Booking management',   sub: 'All system bookings',
    icon: BookText, iconBg: 'bg-amber-50', iconColor: 'text-amber-600',
    href: '/en/booking/mybookings',
  },
  {
    label: 'Data analysis',        sub: 'Reports & business insights',
    icon: BarChart2, iconBg: 'bg-[#EAF3DE]', iconColor: 'text-[#3B6D11]',
    href: '/en/admin/reports',
  },
  {
    label: 'System reports',       sub: 'MIS & system settings',
    icon: Settings, iconBg: 'bg-gray-100', iconColor: 'text-gray-500',
    href: '/en/admin/mis',
  },
];

const BottomAdminPanel: React.FC = () => {
  const router = useRouter();

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.label}
            onClick={() => router.push(action.href)}
            className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl p-4 text-left shadow-sm hover:shadow-md hover:border-gray-200 transition-all group"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${action.iconBg} group-hover:scale-110 transition-transform`}>
              <Icon size={16} className={action.iconColor} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-900">{action.label}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{action.sub}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default BottomAdminPanel;