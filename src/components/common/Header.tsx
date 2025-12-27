'use client';
import React from 'react';

const Header = () => {
  // In a real app, you'd get this from a Context or State Management
  return (
    <header className="bg-green-200 border-b border-gray-200 px-6 py-4 flex justify-between items-center">
      <div>
        <img src="/logo.png" width={80} />
        <h1 className="text-xl font-bold text-green-700"></h1>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">Jane Doe</p> {/* Dynamic name from UserProfile [cite: 131] */}
          <p className="text-xs text-gray-500">Farmer</p>
        </div>
        <div className="avatar avatar-offline-bottom">
        { <div className="w-16 rounded-full">
          <img src="https://cdn.flyonui.com/fy-assets/avatar/avatar-1.png" alt="avatar" />
        </div> }
        </div>
      </div>
    </header>
  );
};

export default Header;