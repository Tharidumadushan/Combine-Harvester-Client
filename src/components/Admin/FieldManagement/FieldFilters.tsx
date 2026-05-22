"use client";

import { Search, X } from "lucide-react";

interface Props {
  search:   string;
  onSearch: (v: string) => void;
  total:    number;
}

export const FieldFilters: React.FC<Props> = ({ search, onSearch, total }) => (
  <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm">
    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex-1">
      <Search size={13} className="text-gray-400 shrink-0" />
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search by field name, farmer name, email or city…"
        className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
      />
      {search && (
        <button onClick={() => onSearch("")} className="text-gray-400 hover:text-gray-600">
          <X size={12} />
        </button>
      )}
    </div>
    <span className="text-[11px] text-gray-400 shrink-0">
      {total} field{total !== 1 ? "s" : ""}
    </span>
  </div>
);