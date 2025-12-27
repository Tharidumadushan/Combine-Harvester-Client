'use client';
import { UserResponse } from '@/types/user';
import React from 'react';
import UserMenu from './UserMenu';

interface HeaderProps {
  user: UserResponse;
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  const style = { 
          backgroundImage: 'url("/paddy-bg-soft.jpeg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }

  return (
    <header className="border-b border-gray-200 px-6 py-4 flex justify-between items-center bg-opacity-50 " style={style}>
      <div>
        <img src="/logo.png" width={80} />
        <h1 className="text-xl font-bold text-green-700"></h1>
      </div>

      <div className="flex items-center gap-4">
        <UserMenu user={user}/>
      </div>
    </header>
  );
};

export default Header;