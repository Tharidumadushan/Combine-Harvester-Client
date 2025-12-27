// Middle raw navigatin icon set
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ActionTileProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
  colorClass: string;
}

export const ActionTile: React.FC<ActionTileProps> = ({title, description, icon: Icon, onClick, colorClass }) => (
<button 
    onClick={onClick}
    className="flex flex-col items-center justify-center p-8 bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-lg hover:border-green-500 transition-all group text-center w-full"
  >
    <div className={`p-5 rounded-2xl ${colorClass} group-hover:scale-110 transition-transform mb-4`}>
      <Icon className="w-10 h-10" />
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 px-4 leading-relaxed">
      {description}
    </p>
  </button>
);