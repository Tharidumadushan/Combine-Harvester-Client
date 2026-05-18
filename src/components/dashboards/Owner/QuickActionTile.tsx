// Quick action tile in the 2×2 grid at the bottom
const QuickActionTile: React.FC<{
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  sub: string;
  onClick: () => void;
}> = ({ icon, iconBg, label, sub, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3 shadow-sm text-left hover:shadow-md transition-shadow"
  >
    <div className={`w-9 h-20 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-medium text-gray-900">{label}</p>
      <p className="text-[12px] text-gray-400 mt-0.5">{sub}</p>
    </div>
  </button>
);

export default QuickActionTile;