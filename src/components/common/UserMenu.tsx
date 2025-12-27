// src/components/common/UserMenu.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { UserResponse } from '@/types/user';
import api from '@/services/api';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UserMenuProps {
  user: UserResponse;
}

const UserMenu: React.FC<UserMenuProps> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      // 1. Call the backend logout API to invalidate the refresh token 
      await api.post('/auth/logout');
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // 2. Clear local auth data regardless of API success
      localStorage.removeItem('accessToken');
      // 3. Redirect to login page
      router.push('/login');
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger: The user profile part provided by you */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-4 hover:bg-black/5 p-1 rounded-xl transition-colors text-left"
      >
        <div className="hidden sm:block text-right">
          <p className="text-sm font-bold text-gray-900 leading-tight">
            {user.UserProfile.first_name} {user.UserProfile.last_name}
          </p>
          <p className="text-[10px] font-bold text-aswenna-green uppercase tracking-wide">
            {user.role} 
          </p>
        </div>
        
        <div className="relative">
          <div className="w-10 h-10 rounded-full border-2 border-aswenna-gold overflow-hidden">
            <img 
              src="https://cdn.flyonui.com/fy-assets/avatar/avatar-1.png" 
              alt="User Avatar" 
              className="w-full h-full object-cover"
            />
          </div>
          {/* Status Indicator */}
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Popup Menu (Glassmorphism) */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 glass-widget z-[100] shadow-xl animate-in fade-in zoom-in duration-200 origin-top-right">
          <div className="p-4 border-b border-gray-100">
            <p className="text-xs text-gray-500">Logged in as</p>
            <p className="text-sm font-bold truncate">{user.email} [cite: 125]</p>
          </div>
          
          <div className="p-2">
            <button 
              onClick={() => router.push('/dashboard/profile')}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-aswenna-green/10 hover:text-aswenna-green rounded-lg transition-colors"
            >
              <User className="w-4 h-4" /> My Profile
            </button>
            <button 
              onClick={() => router.push('/dashboard/settings')}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-aswenna-green/10 hover:text-aswenna-green rounded-lg transition-colors"
            >
              <Settings className="w-4 h-4" /> Account Settings
            </button>
          </div>

          <div className="p-2 border-t border-gray-100">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;