"use client";

import { useRouter } from "next/navigation";
import {
  ArrowUp, ArrowDown, ArrowUpDown,
  Pencil, Trash2, MapPin, Mail, Phone,
} from "lucide-react";
import { Field } from "@/types/field";
import { SortKey } from "./hooks/useAdminFields";

interface Props {
  fields:        Field[];
  sortKey:       SortKey;
  sortAsc:       boolean;
  onSort:        (key: SortKey) => void;
  onDelete:      (fieldId: string) => void;
  page:          number;
  totalPages:    number;
  pageSize:      number;
  totalFiltered: number;
  onPage:        (n: number) => void;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

// ── SortIcon — defined outside so it is never recreated during render ─────────
interface SortIconProps { col: SortKey; active: SortKey; asc: boolean }
const SortIcon: React.FC<SortIconProps> = ({ col, active, asc }) => {
  if (col !== active) return <ArrowUpDown size={10} className="text-gray-300 ml-1" />;
  return asc
    ? <ArrowUp   size={10} className="text-[#EAF3DE] ml-1" />
    : <ArrowDown size={10} className="text-[#EAF3DE] ml-1" />;
};

// ── SortableTh — defined outside to avoid "component created during render" ───
interface SortableThProps {
  col:       SortKey;
  label:     string;
  className?: string;
  sortKey:   SortKey;
  sortAsc:   boolean;
  onSort:    (key: SortKey) => void;
}
const SortableTh: React.FC<SortableThProps> = ({
  col, label, className, sortKey, sortAsc, onSort,
}) => (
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

export const FieldTable: React.FC<Props> = ({
  fields, sortKey, sortAsc, onSort, onDelete,
  page, totalPages, pageSize, totalFiltered, onPage,
}) => {
  const router = useRouter();
  const start  = (page - 1) * pageSize;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
      <table className="w-full text-sm table-fixed">
        <thead>
          <tr className="bg-[#3B6D11]">
            <SortableTh
              col="field_name" label="Field"  className="w-[20%]"
              sortKey={sortKey} sortAsc={sortAsc} onSort={onSort}
            />
            <SortableTh
              col="calculated_area_acres" label="Area" className="w-[12%]"
              sortKey={sortKey} sortAsc={sortAsc} onSort={onSort}
            />
            <th className="px-4 py-3 text-left text-[9px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[22%]">
              Farmer
            </th>
            <th className="px-4 py-3 text-left text-[9px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[22%]">
              Contact
            </th>
            <SortableTh
              col="created_at" label="Created" className="w-[13%]"
              sortKey={sortKey} sortAsc={sortAsc} onSort={onSort}
            />
            <th className="px-4 py-3 text-right text-[9px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[11%]">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {fields.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-12 text-sm text-gray-400 italic">
                No fields match the current search.
              </td>
            </tr>
          ) : (
            fields.map((field) => {
              const farmer  = field.farmer;
              const profile = farmer?.UserProfile;
              const fullName = profile
                ? `${profile.first_name} ${profile.last_name}`
                : "—";
              const sqm = (Number(field.calculated_area_acres) * 4046.86).toFixed(0);

              return (
                <tr key={field.field_id} className="hover:bg-gray-50 transition-colors">

                  {/* Field name */}
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#EAF3DE] flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin size={12} className="text-[#3B6D11]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-900 truncate">
                          {field.field_name}
                        </p>
                        <p className="text-[9px] text-gray-300 font-mono mt-0.5">
                          ...{field.field_id.slice(-8)}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Area */}
                  <td className="px-4 py-3">
                    <p className="text-xs font-medium text-gray-900">
                      {Number(field.calculated_area_acres).toFixed(3)} ac
                    </p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {Number(sqm).toLocaleString()} m²
                    </p>
                  </td>

                  {/* Farmer name + business + city */}
                  <td className="px-4 py-3">
                    {profile ? (
                      <div>
                        <p className="text-xs font-medium text-gray-900">{fullName}</p>
                        {profile.business_name && (
                          <p className="text-[10px] text-gray-400 mt-0.5 truncate">
                            {profile.business_name}
                          </p>
                        )}
                        {profile.city && (
                          <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <MapPin size={9} /> {profile.city}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-[10px] text-gray-300 italic">
                        ...{field.farmer_id.slice(-8)}
                      </span>
                    )}
                  </td>

                  {/* Farmer email + phone */}
                  <td className="px-4 py-3">
                    {farmer ? (
                      <div className="space-y-1">
                        <p className="text-[11px] text-gray-600 flex items-center gap-1 truncate">
                          <Mail size={9} className="shrink-0 text-gray-400" />
                          {farmer.email}
                        </p>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1">
                          <Phone size={9} className="shrink-0 text-gray-400" />
                          {farmer.phone_number}
                        </p>
                      </div>
                    ) : (
                      <span className="text-[10px] text-gray-300 italic">—</span>
                    )}
                  </td>

                  {/* Created */}
                  <td className="px-4 py-3 text-[10px] text-gray-400">
                    {fmtDate(field.created_at)}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() =>
                          router.push(`/en/dashboard/fields/edit/${field.field_id}`)
                        }
                        title="Edit field"
                        className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
                      >
                        <Pencil size={11} />
                      </button>
                      <button
                        onClick={() => onDelete(field.field_id)}
                        title="Delete field"
                        className="w-7 h-7 rounded-lg bg-red-50 text-red-700 flex items-center justify-center hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </td>

                </tr>
              );
            })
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
                <span key={`e-${i}`} className="px-1.5 text-xs text-gray-400">…</span>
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