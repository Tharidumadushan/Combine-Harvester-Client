import { MapPin, Ruler, BarChart2, Filter } from "lucide-react";

interface Props {
  total: number; totalAcres: string; avgAcres: string; results: number;
}

export const FieldStatCards: React.FC<Props> = ({
  total, totalAcres, avgAcres, results,
}) => {
  const cards = [
    { label: "Total fields",   value: total,      sub: "registered",       icon: <MapPin size={14} className="text-[#3B6D11]" />,    bg: "bg-[#EAF3DE]" },
    { label: "Total area",     value: `${totalAcres} ac`, sub: "combined", icon: <Ruler size={14} className="text-blue-600" />,      bg: "bg-blue-50"   },
    { label: "Average area",   value: `${avgAcres} ac`,   sub: "per field",icon: <BarChart2 size={14} className="text-amber-600" />, bg: "bg-amber-50"  },
    { label: "Filtered",       value: results,    sub: "matching search",   icon: <Filter size={14} className="text-[#3B6D11]" />,    bg: "bg-[#EAF3DE]" },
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