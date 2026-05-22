// components/Admin/UserManagement/UserFilters.tsx
"use client";

import { Search, X } from "lucide-react";
import { RoleFilter, StatusFilter } from "./hooks/useUsers";

interface Props {
  search:      string;
  onSearch:    (v: string) => void;
  role:        RoleFilter;
  onRole:      (v: RoleFilter) => void;
  status:      StatusFilter;
  onStatus:    (v: StatusFilter) => void;
  totalShown:  number;
}

export const UserFilters: React.FC<Props> = ({
  search, onSearch, role, onRole, status, onStatus, totalShown,
}) => (
  <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 flex items-center gap-3 flex-wrap shadow-sm">

    {/* Search */}
    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-[200px]">
      <Search size={13} className="text-gray-400 shrink-0" />
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search by name, email, city…"
        className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
      />
      {search && (
        <button onClick={() => onSearch("")} className="text-gray-400 hover:text-gray-600">
          <X size={12} />
        </button>
      )}
    </div>

    {/* Role filter */}
    <select
      value={role}
      onChange={(e) => onRole(e.target.value as RoleFilter)}
      className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 text-gray-700 outline-none appearance-none cursor-pointer"
    >
      <option value="ALL">All roles</option>
      <option value="FARMER">Farmer</option>
      <option value="HARVESTER_OWNER">Harvester owner</option>
      <option value="SYSTEM_ADMIN">Admin</option>
    </select>

    {/* Status filter */}
    <select
      value={status}
      onChange={(e) => onStatus(e.target.value as StatusFilter)}
      className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 text-gray-700 outline-none appearance-none cursor-pointer"
    >
      <option value="ALL">All status</option>
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>

    <span className="text-[11px] text-gray-400 ml-auto shrink-0">
      {totalShown} user{totalShown !== 1 ? "s" : ""}
    </span>
  </div>
);