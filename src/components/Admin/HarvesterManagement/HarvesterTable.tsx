// components/Admin/HarvesterManagement/HarvesterTable.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowUp, ArrowDown, ArrowUpDown,
    Pencil, MapPin, Copy, Check,
} from "lucide-react";
import { Harvester } from "@/types/harvester";
import { LocationModal } from "./LocationModal";
import { SortKey } from "./hooks/useAdminHarvesters";

interface Props {
    harvesters: Harvester[];
    sortKey: SortKey;
    sortAsc: boolean;
    onSort: (key: SortKey) => void;
    page: number;
    totalPages: number;
    pageSize: number;
    totalFiltered: number;
    onPage: (n: number) => void;
}

function fmtDate(iso?: string) {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
    });
}

// ── Defined OUTSIDE HarvesterTable ───────────────────────────────────────────

interface SortableThProps {
    col: SortKey;
    label: string;
    className?: string;
    sortKey: SortKey;
    sortAsc: boolean;
    onSort: (key: SortKey) => void;
}

const SortableThd: React.FC<SortableThProps> = ({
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

// Copy-to-clipboard button with transient feedback
const CopyButton: React.FC<{ text: string }> = ({ text }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback for browsers that block clipboard
            const el = document.createElement("textarea");
            el.value = text;
            document.body.appendChild(el);
            el.select();
            document.execCommand("copy");
            document.body.removeChild(el);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            onClick={handleCopy}
            title="Copy harvester ID"
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${copied
                    ? "bg-[#EAF3DE] text-[#27500A]"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
        >
            {copied ? <Check size={11} /> : <Copy size={11} />}
        </button>
    );
};

const SortIcon: React.FC<{ col: SortKey; active: SortKey; asc: boolean }> = ({
    col, active, asc,
}) => {
    if (col !== active) return <ArrowUpDown size={10} className="text-gray-300 ml-1" />;
    return asc
        ? <ArrowUp size={10} className="text-[#EAF3DE] ml-1" />
        : <ArrowDown size={10} className="text-[#EAF3DE] ml-1" />;
};

export const HarvesterTable: React.FC<Props> = ({
    harvesters, sortKey, sortAsc, onSort,
    page, totalPages, pageSize, totalFiltered, onPage,
}) => {
    const router = useRouter();
    const [locationHarvester, setLocationHarvester] = useState<Harvester | null>(null);

    const start = (page - 1) * pageSize;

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
        <>
            <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-sm table-fixed">
                    <thead>
                        <tr className="bg-[#3B6D11]">
                            <SortableThd
                                col="harvester_name" label="Machine" className="w-[26%] text-[14px]"
                                sortKey={sortKey} sortAsc={sortAsc} onSort={onSort}
                            />
                            <th className="px-4 py-3 text-left text-[14px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[24%]">
                                Description
                            </th>
                            <th className="px-4 py-3 text-left text-[14px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[16%]">
                                Details
                            </th>
                            <th className="px-4 py-3 text-left text-[14px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[9%]">
                                Status
                            </th>
                            <SortableThd
                                col="created_at" label="Created" className="w-[12%] text-[14px]"
                                sortKey={sortKey} sortAsc={sortAsc} onSort={onSort}
                            />
                            <th className="px-4 py-3 text-right text-[14px] font-medium text-[#EAF3DE]/70 uppercase tracking-widest w-[13%]">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {harvesters.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="text-center py-12 text-sm text-gray-400 italic">
                                    No harvesters match the current filters.
                                </td>
                            </tr>
                        ) : (
                            harvesters.map((h) => {
                                const displayName = h.harvester_name ?? h.model_name;
                                const price = h.HarvesterPricings?.find((p) => p.is_active);

                                return (
                                    <tr
                                        key={h.harvester_id}
                                        className={`hover:bg-gray-50 transition-colors ${!h.is_active ? "opacity-60" : ""}`}
                                    >
                                        {/* Machine cell */}
                                        <td className="px-4 py-3">
                                            <div className="flex items-start gap-2.5">
                                                <div className="w-8 h-8 rounded-lg bg-[#EAF3DE] flex items-center justify-center shrink-0 mt-0.5">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B6D11" strokeWidth="1.8" strokeLinecap="round">
                                                        <rect x="1" y="3" width="15" height="13" rx="1" /><path d="M16 8h4l3 6v3h-7z" />
                                                        <circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
                                                    </svg>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-medium text-gray-900 truncate">{displayName}</p>
                                                    <p className="text-[14px] text-gray-400 truncate">
                                                        {[h.brand, h.model_name, h.manufacture_year].filter(Boolean).join(" · ")}
                                                    </p>
                                                    <p className="text-[12px] text-gray-300 font-mono mt-0.5">
                                                        ...{h.harvester_id.slice(-8)}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Description */}
                                        <td className="px-4 py-3">
                                            <p className="text-[14px] text-gray-500 line-clamp-2 leading-relaxed">
                                                {h.description ?? "—"}
                                            </p>
                                        </td>

                                        {/* Details */}
                                        <td className="px-4 py-3">
                                            <div className="space-y-0.5">
                                                {h.acres_per_hour && (
                                                    <p className="text-[14px] text-gray-700">{h.acres_per_hour} ac/hr</p>
                                                )}
                                                {h.current_district && (
                                                    <p className="text-[12px] text-gray-400 flex items-center gap-1">
                                                        <MapPin size={9} /> {h.current_district}
                                                    </p>
                                                )}
                                                {price && (
                                                    <p className="text-[12px] text-[#3B6D11]">
                                                        LKR {Number(price.price_per_unit).toLocaleString()}
                                                        {price.rate_type === "PER_AREA" ? " /ac" : " /hr"}
                                                    </p>
                                                )}
                                                {h.completed_jobs !== undefined && (
                                                    <p className="text-[10px] text-gray-400">
                                                        {h.completed_jobs} jobs · ★ {h.average_rating}
                                                    </p>
                                                )}
                                            </div>
                                        </td>

                                        {/* Status */}
                                        <td className="px-4 py-3">
                                            <span className={`text-[14px] font-medium rounded-full px-2.5 py-0.5 ${h.is_active
                                                    ? "bg-[#EAF3DE] text-[#27500A]"
                                                    : "bg-red-50 text-red-700"
                                                }`}>
                                                {h.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        {/* Created */}
                                        <td className="px-4 py-3 text-[14px] text-gray-400">
                                            {fmtDate(h.created_at)}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <CopyButton text={h.harvester_id} />
                                                <button
                                                    onClick={() => setLocationHarvester(h)}
                                                    title="View location"
                                                    className="w-10 h-10 rounded-lg bg-[#EAF3DE] text-[#27500A] flex items-center justify-center hover:bg-[#C0DD97] transition-colors"
                                                >
                                                    <MapPin size={14} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        router.push(`/en/dashboard/harvesters/edit/${h.harvester_id}`)
                                                    }
                                                    title="Edit harvester"
                                                    className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
                                                >
                                                    <Pencil size={14} />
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
                                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${page === n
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

            {/* Location modal — rendered outside table to avoid z-index issues */}
            {locationHarvester && (
                <LocationModal
                    harvester={locationHarvester}
                    onClose={() => setLocationHarvester(null)}
                />
            )}
        </>
    );
};