// components/Admin/UserManagement/UserTable.tsx
"use client";

import { useRouter } from "next/navigation";
import { ArrowUpDown, Pencil, EyeOff, Eye, ArrowUp, ArrowDown } from "lucide-react";
import { AdminUserManagementResponse, UserManagementResponse } from "@/types/userData";
import { UserRoleBadge }   from "./UserRoleBadge";
import { UserStatusBadge } from "./UserStatusBadge";
import { SortKey }         from "./hooks/useUsers";

interface Props {
  users:        AdminUserManagementResponse[];
  sortKey:      SortKey;
  sortAsc:      boolean;
  onSort:       (key: SortKey) => void;
  onToggle:     (userId: string, current: boolean) => void;
  page:         number;
  totalPages:   number;
  pageSize:     number;
  totalFiltered: number;
  onPage:       (n: number) => void;
}

function fmtDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function initials(u: AdminUserManagementResponse) {
  return `${u.UserProfile.first_name?.[0] ?? ""}${u.UserProfile.last_name?.[0] ?? ""}`.toUpperCase();
}

function fullAddress(u: AdminUserManagementResponse) {
  return [u.UserProfile.address_line1, u.UserProfile.address_line2]
    .filter(Boolean).join(", ") || "—";
}

const SortIcon: React.FC<{ col: SortKey; active: SortKey; asc: boolean }> = ({
  col, active, asc,
}) => {
  if (col !== active) return <ArrowUpDown size={10} className="text-gray-300 ml-1" />;
  return asc
    ? <ArrowUp   size={10} className="text-[#EAF3DE] ml-1" />
    : <ArrowDown size={10} className="text-[#EAF3DE] ml-1" />;
};

export const UserTable: React.FC<Props> = ({
  users, sortKey, sortAsc, onSort, onToggle,
  page, totalPages, pageSize, totalFiltered, onPage,
}) => {
  const router = useRouter();
  const start  = (page - 1) * pageSize;

  const SortableTh: React.FC<{
    col: SortKey; label: string; className?: string;
  }> = ({ col, label, className }) => (
    <th
      onClick={() => onSort(col)}
      className={`px-4 py-3 text-left text-[9px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest cursor-pointer select-none hover:text-[#EAF3DE] transition-colors ${className ?? ""}`}
    >
      <span className="inline-flex items-center">
        {label}
        <SortIcon col={col} active={sortKey} asc={sortAsc} />
      </span>
    </th>
  );

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
      <table className="w-full text-sm table-fixed">

        {/* Header */}
        <thead>
          <tr className="bg-[#3B6D11]">
            <SortableTh col="first_name"  label="User"     className="w-[22%]" />
            <th className="px-4 py-3 text-left text-[9px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[22%]">Address</th>
            <SortableTh col="role"        label="Role"     className="w-[10%]" />
            <th className="px-4 py-3 text-left text-[9px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[9%]">Status</th>
            <SortableTh col="created_at"  label="Joined"   className="w-[12%]" />
            <th className="px-4 py-3 text-right text-[9px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[10%]">Actions</th>
          </tr>
        </thead>

        {/* Body */}
        <tbody className="divide-y divide-gray-100">
          {users.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-12 text-sm text-gray-400 italic">
                No users match the current filters.
              </td>
            </tr>
          ) : (
            users.map((u) => (
              <tr
                key={u.user_id}
                className={`hover:bg-gray-50 transition-colors ${!u.is_active ? "opacity-60" : ""}`}
              >
                {/* User cell */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#EAF3DE] flex items-center justify-center text-[11px] font-medium text-[#27500A] shrink-0">
                      {initials(u)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[14px] font-medium text-gray-900 truncate">
                        {u.UserProfile.first_name} {u.UserProfile.last_name}
                      </p>
                      <p className="text-[12px] text-gray-400 truncate">
                        {u.UserProfile.business_name || u.email}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Address cell */}
                <td className="px-4 py-3">
                  <p className="text-[14px] text-gray-700 truncate">{fullAddress(u)}</p>
                  <p className="text-[12px] text-gray-400 truncate">
                    {[u.UserProfile.city, u.UserProfile.state_province]
                      .filter(Boolean).join(", ") || "—"}
                  </p>
                </td>

                {/* Role */}
                <td className="px-4 py-3">
                  <UserRoleBadge role={u.role} />
                </td>

                {/* Status */}
                <td className="px-4 py-3">
                  <UserStatusBadge active={u.is_active} />
                </td>

                {/* Joined */}
                <td className="px-4 py-3 text-[14px] text-gray-400">
                  {fmtDate(u.created_at)}
                </td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() =>
                        router.push(`/en/admin/UserManagement/edit/${u.user_id}`)
                      }
                      title="Edit user"
                      className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      onClick={() => onToggle(u.user_id, u.is_active)}
                      title={u.is_active ? "Disable user" : "Enable user"}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                        u.is_active
                          ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                          : "bg-[#EAF3DE] text-[#27500A] hover:bg-[#C0DD97]"
                      }`}
                    >
                      {u.is_active ? <EyeOff size={12} /> : <Eye size={12} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
        <p className="text-[11px] text-gray-400">
          Showing {totalFiltered === 0 ? 0 : start + 1}–
          {Math.min(start + pageSize, totalFiltered)} of {totalFiltered}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPage(page - 1)}
            disabled={page <= 1}
            className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ←
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
            .reduce<(number | "…")[]>((acc, n, i, arr) => {
              if (i > 0 && (n as number) - (arr[i - 1] as number) > 1) acc.push("…");
              acc.push(n); return acc;
            }, [])
            .map((n, i) =>
              n === "…" ? (
                <span key={`ellipsis-${i}`} className="px-1.5 text-xs text-gray-400">…</span>
              ) : (
                <button
                  key={n}
                  onClick={() => onPage(n as number)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    page === n
                      ? "bg-[#3B6D11] text-[#EAF3DE]"
                      : "border border-gray-200 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {n}
                </button>
              )
            )}
          <button
            onClick={() => onPage(page + 1)}
            disabled={page >= totalPages}
            className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
};