import React, { useContext } from 'react';
import UserMenu from './UserMenu';
import { useAuth } from '@/context/AuthContext';
import HeaderImage from './HeaderImage';


const Header: React.FC = () => {

  const style = { 
          //backgroundImage: 'url("/paddy-bg-soft.jpeg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }

  return (
    <header className="border-b border-gray-200 px-6 py-2 flex justify-between items-center bg-opacity-50 " style={style}>
      <HeaderImage/>

      <div className="flex items-center gap-4">
        <UserMenu/>
      </div>
    </header>
  );
};

export default Header;