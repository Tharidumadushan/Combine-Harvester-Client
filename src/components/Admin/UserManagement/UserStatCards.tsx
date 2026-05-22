// components/Admin/UserManagement/UserStatCards.tsx
import { Users, Sprout, Tractor, UserX } from "lucide-react";

interface Props {
  total: number; farmers: number; owners: number; inactive: number;
}

export const UserStatCards: React.FC<Props> = ({
  total, farmers, owners, inactive,
}) => {
  const cards = [
    { label: "Total users",  value: total,    sub: "All roles",          icon: <Users size={15} className="text-[#3B6D11]" />,  bg: "bg-[#EAF3DE]" },
    { label: "Farmers",      value: farmers,  sub: `${Math.round(farmers/total*100)||0}% of users`, icon: <Sprout size={15} className="text-[#3B6D11]" />,  bg: "bg-[#EAF3DE]" },
    { label: "Owners",       value: owners,   sub: `${Math.round(owners/total*100)||0}% of users`,  icon: <Tractor size={15} className="text-blue-600" />, bg: "bg-blue-50"   },
    { label: "Inactive",     value: inactive, sub: "Disabled accounts",  icon: <UserX size={15} className="text-red-600" />,   bg: "bg-red-50"    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div key={c.label} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[14px] text-gray-400 uppercase tracking-widest">{c.label}</p>
            <div className={`w-15 h-15 rounded-xl flex items-center justify-center ${c.bg}`}>
              {c.icon}
            </div>
          </div>
          <p className="text-4xl font-medium text-gray-900 leading-none">{c.value}</p>
          <p className="text-[10px] text-gray-400 mt-1.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
};