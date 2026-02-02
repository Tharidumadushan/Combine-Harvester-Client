import React, { useContext } from 'react';
import UserMenu from './UserMenu';
import { useAuth } from '@/context/AuthContext';


const Header: React.FC = () => {

  const style = { 
          //backgroundImage: 'url("/paddy-bg-soft.jpeg")',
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
        <UserMenu/>
      </div>
    </header>
  );
};

export default Header;