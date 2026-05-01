'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon: Icon,
  color = 'text-blue-600'
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4 flex items-center justify-between hover:shadow-md transition">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h2 className="text-xl font-semibold text-gray-800">{value}</h2>
      </div>

      <div className={`p-3 rounded-xl bg-gray-100 ${color}`}>
        <Icon size={20} />
      </div>
    </div>
  );
};

export default KpiCard;