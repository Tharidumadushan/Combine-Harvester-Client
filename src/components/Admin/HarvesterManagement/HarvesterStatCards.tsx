// components/Admin/HarvesterManagement/HarvesterStatCards.tsx
import { Tractor, CheckCircle2, EyeOff, Star } from "lucide-react";

interface Props {
  total: number; active: number; inactive: number; avgRating: string;
}

export const HarvesterStatCards: React.FC<Props> = ({
  total, active, inactive, avgRating,
}) => {
  const cards = [
    {
      label: "Total machines",   value: total,      sub: "registered",
      icon: <Tractor size={14} className="text-[#3B6D11]" />,       bg: "bg-[#EAF3DE]",
    },
    {
      label: "Active",           value: active,     sub: "available for booking",
      icon: <CheckCircle2 size={14} className="text-[#3B6D11]" />,  bg: "bg-[#EAF3DE]",
    },
    {
      label: "Inactive",         value: inactive,   sub: "unlisted",
      icon: <EyeOff size={14} className="text-red-600" />,          bg: "bg-red-50",
    },
    {
      label: "Avg rating",       value: avgRating,  sub: "platform average",
      icon: <Star size={14} className="text-amber-600" />,          bg: "bg-amber-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div key={c.label} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] text-gray-400 uppercase tracking-widest">{c.label}</p>
            <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${c.bg}`}>
              {c.icon}
            </div>
          </div>
          <p className="text-2xl font-medium text-gray-900 leading-none">{c.value}</p>
          <p className="text-[10px] text-gray-400 mt-1.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
};