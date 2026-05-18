// Single stat tile used in the fleet overview row
const StatTile: React.FC<{
  icon: React.ReactNode;
  iconBg: string;
  value: number | string;
  label: string;
}> = ({ icon, iconBg, value, label }) => (
  <div className="bg-white border border-gray-100 rounded-xl p-2.5 text-center shadow-sm">
    <div className={`w-7 h-7 rounded-lg flex items-center justify-center mx-auto mb-1.5 ${iconBg}`}>
      {icon}
    </div>
    <p className="text-base font-medium text-gray-900 leading-none">{value}</p>
    <p className="text-[9px] text-gray-400 mt-1">{label}</p>
  </div>
);

export default StatTile;