// components/Admin/HarvesterManagement/HarvesterFilters.tsx
"use client";

import { Search, X } from "lucide-react";
import { StatusFilter } from "../UserManagement/hooks/useUsers";

interface Props {
  search:     string;
  onSearch:   (v: string) => void;
  status:     StatusFilter;
  onStatus:   (v: StatusFilter) => void;
  total:      number;
}

export const HarvesterFilters: React.FC<Props> = ({
  search, onSearch, status, onStatus, total,
}) => (
  <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 flex items-center gap-3 flex-wrap shadow-sm">

    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-[200px]">
      <Search size={13} className="text-gray-400 shrink-0" />
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search by name, brand, model, district…"
        className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
      />
      {search && (
        <button onClick={() => onSearch("")} className="text-gray-400 hover:text-gray-600">
          <X size={12} />
        </button>
      )}
    </div>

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
      {total} harvester{total !== 1 ? "s" : ""}
    </span>
  </div>
);