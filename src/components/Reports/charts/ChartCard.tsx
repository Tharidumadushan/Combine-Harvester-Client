'use client';

import React from 'react';

interface Props {
  title: string;
  children: React.ReactNode;
}

const ChartCard: React.FC<Props> = ({ title, children }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-lg transition border border-gray-100">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">
        {title}
      </h3>
      {children}
    </div>
  );
};

export default ChartCard;