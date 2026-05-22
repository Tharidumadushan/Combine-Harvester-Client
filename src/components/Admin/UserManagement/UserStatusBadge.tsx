// components/Admin/UserManagement/UserStatusBadge.tsx

export const UserStatusBadge: React.FC<{ active: boolean }> = ({ active }) => (
  <span className={`text-[12px] font-medium rounded-full px-2.5 py-0.5 ${
    active ? "bg-[#EAF3DE] text-[#27500A]" : "bg-red-50 text-red-700"
  }`}>
    {active ? "Active" : "Inactive"}
  </span>
);