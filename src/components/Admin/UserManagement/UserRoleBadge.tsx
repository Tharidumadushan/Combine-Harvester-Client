// components/Admin/UserManagement/UserRoleBadge.tsx

type Role = "FARMER" | "HARVESTER_OWNER" | "SYSTEM_ADMIN";

const ROLE_STYLES: Record<Role, string> = {
  FARMER:          "bg-[#EAF3DE] text-[#27500A]",
  HARVESTER_OWNER: "bg-blue-50 text-blue-800",
  SYSTEM_ADMIN:    "bg-purple-50 text-purple-800",
};
const ROLE_LABELS: Record<Role, string> = {
  FARMER:          "Farmer",
  HARVESTER_OWNER: "Owner",
  SYSTEM_ADMIN:    "Admin",
};

export const UserRoleBadge: React.FC<{ role: string }> = ({ role }) => {
  const style = ROLE_STYLES[role as Role] ?? "bg-gray-100 text-gray-600";
  const label = ROLE_LABELS[role as Role] ?? role.replace(/_/g, " ");
  return (
    <span className={`text-[14px] font-medium rounded-full px-2.5 py-0.5 ${style}`}>
      {label}
    </span>
  );
};