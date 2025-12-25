'use client';
import React from 'react';

const Header = () => {
  // In a real app, you'd get this from a Context or State Management
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
      <h1 className="text-xl font-bold text-green-700">Harvester Connect SL</h1>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">Jane Doe</p> {/* Dynamic name from UserProfile [cite: 131] */}
          <p className="text-xs text-gray-500">Farmer</p>
        </div>
        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
          JD
        </div>
      </div>
    </header>
  );
};

export default Header;