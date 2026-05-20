'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface RecentUser {
  user_id:    string;
  email:      string;
  role:       string;
  created_at: string;
  UserProfile: {
    first_name: string;
    last_name:  string;
  };
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60)   return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

const ROLE_LABEL: Record<string, string> = {
  FARMER:           'Farmer',
  HARVESTER_OWNER:  'Owner',
  SYSTEM_ADMIN:     'Admin',
};

const AdminRecentUsers: React.FC = () => {
  const [users, setUsers]     = useState<RecentUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get<RecentUser[]>('/users?limit=5&sort=created_at');
        setUsers(res.data);
      } catch {
        toast.error('Failed to load recent users');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
      {loading ? (
        <div className="p-4 space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {users.map((u) => {
            const name    = `${u.UserProfile.first_name} ${u.UserProfile.last_name}`;
            const initial = u.UserProfile.first_name.charAt(0).toUpperCase();
            return (
              <div key={u.user_id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-7 h-7 rounded-full bg-[#EAF3DE] flex items-center justify-center text-[11px] font-medium text-[#27500A] shrink-0">
                  {initial}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900 truncate">{name}</p>
                  <p className="text-[10px] text-gray-400">
                    {ROLE_LABEL[u.role] ?? u.role} · {timeAgo(u.created_at)}
                  </p>
                </div>
                <span className="text-[9px] font-medium bg-[#EAF3DE] text-[#27500A] rounded-full px-2 py-0.5 shrink-0">
                  Active
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminRecentUsers;