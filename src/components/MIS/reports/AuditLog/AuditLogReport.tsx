'use client';

import React, { useState, useCallback, useMemo, ErrorInfo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft,
    ClipboardList,
    Download,
    Printer,
    Info,
    FileBarChart,
    BarChart3,
    ChevronLeft,
    ChevronRight,
    Copy,
    Check,
    ShieldCheck,
    Users,
    Hash,
    Clock,
} from 'lucide-react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell,
} from 'recharts';

import api from '@/services/api';
import AuditLogFiltersPanel from './AuditLogFilters';
import {
    AuditLogFilters,
    AuditLogResponse,
    AuditLogRow,
    AuditSummaryByStatus,
    AuditPagination,
    BookingStatus,
} from './auditLog.types';

// Shared colour + label maps from Report 1
import { STATUS_COLORS, STATUS_LABELS } from '../BookingVolume/BookingVolumeChart';

// ─── Constants ────────────────────────────────────────────────────────────────

const today    = new Date().toISOString().split('T')[0];
const threeAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const DEFAULT_FILTERS: AuditLogFilters = {
    start_date:         threeAgo,
    end_date:           today,
    status:             '',
    changed_by_user_id: '',
    booking_id:         '',
    page:               1,
    limit:              50,
};

const ROLE_LABELS: Record<string, string> = {
    FARMER:          'Farmer',
    HARVESTER_OWNER: 'Harvester Owner',
    ADMIN:           'Admin',
};

const ROLE_COLORS: Record<string, string> = {
    FARMER:          'bg-amber-50 text-amber-700',
    HARVESTER_OWNER: 'bg-orange-50 text-orange-700',
    ADMIN:           'bg-purple-50 text-purple-700',
};

// ─── Formatters ───────────────────────────────────────────────────────────────

const fmt = (n: string | number | null | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
    });
};

const fmtDateTime = (iso: string): { date: string; time: string } => {
    const d = new Date(iso);
    return {
        date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
};

const truncateUUID = (uuid: string | null): string => {
    if (!uuid) return '—';
    return `${uuid.slice(0, 8)}…${uuid.slice(-4)}`;
};

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (
    rows:    AuditLogRow[],
    summary: AuditSummaryByStatus[],
    filters: AuditLogFilters,
) => {
    const headers = [
        'Change Time', 'Booking ID', 'Status Changed To',
        'Changed By Name', 'Changed By Email', 'Changed By Role',
        'Current Booking Status', 'History ID',
    ];
    const lines = rows.map(r => [
        r.change_time,
        r.booking_id,
        STATUS_LABELS[r.new_status] ?? r.new_status,
        r.changed_by_name ?? '',
        r.changed_by_email ?? '',
        r.changed_by_role ?? '',
        r.current_booking_status ? (STATUS_LABELS[r.current_booking_status] ?? r.current_booking_status) : '',
        r.history_id,
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));

    const summaryLines = [
        '',
        '── Changes by Status ──',
        'Status,Change Count,Unique Bookings Affected',
        ...summary.map(s =>
            `"${STATUS_LABELS[s.status] ?? s.status}",${s.change_count},${s.unique_bookings_affected}`
        ),
        '',
        `Date Range,"${filters.start_date} to ${filters.end_date}"`,
        filters.status             ? `Status Filter,"${STATUS_LABELS[filters.status] ?? filters.status}"` : '',
        filters.changed_by_user_id ? `User Filter,"${filters.changed_by_user_id}"` : '',
        filters.booking_id         ? `Booking Filter,"${filters.booking_id}"` : '',
    ].filter(Boolean);

    const csv  = [headers.map(h => `"${h}"`).join(','), ...lines, ...summaryLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `audit-log_${filters.start_date}_${filters.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

// KPI card — same shape as all other reports
const KpiCard: React.FC<{
    label:     string;
    value:     string;
    sub?:      string;
    icon:      React.ReactNode;
    iconBg:    string;
    iconColor: string;
}> = ({ label, value, sub, icon, iconBg, iconColor }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg} ${iconColor}`}>
            {icon}
        </div>
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">{label}</p>
            <p className="text-2xl font-extrabold text-gray-900 leading-none">{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
    </div>
);

// Status badge — same dynamic colour pattern as other reports
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const color = STATUS_COLORS[status] ?? '#9ca3af';
    const label = STATUS_LABELS[status] ?? status;
    return (
        <span
            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
            style={{ background: `${color}18`, color }}
        >
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
            {label}
        </span>
    );
};

// Role badge
const RoleBadge: React.FC<{ role: string | null }> = ({ role }) => {
    if (!role) return <span className="text-xs text-gray-300">—</span>;
    return (
        <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md ${ROLE_COLORS[role] ?? 'bg-gray-50 text-gray-500'}`}>
            {ROLE_LABELS[role] ?? role}
        </span>
    );
};

// Copyable UUID — shows truncated UUID with a click-to-copy button
const CopyUUID: React.FC<{ uuid: string | null }> = ({ uuid }) => {
    const [copied, setCopied] = React.useState(false);
    if (!uuid) return <span className="text-xs text-gray-300">—</span>;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(uuid);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // silently fail if clipboard not available
        }
    };

    return (
        <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 group"
            title={uuid}
        >
            <span className="text-xs font-mono text-gray-500 group-hover:text-gray-800 transition">
                {truncateUUID(uuid)}
            </span>
            {copied
                ? <Check size={11} className="text-green-500" />
                : <Copy size={11} className="text-gray-300 group-hover:text-gray-500 transition" />
            }
        </button>
    );
};

// Summary bar chart — changes per status type
const SummaryChart: React.FC<{ summary: AuditSummaryByStatus[] }> = ({ summary }) => {
    const chartData = [...summary]
        .sort((a, b) => parseInt(b.change_count) - parseInt(a.change_count))
        .map(s => ({
            name:  STATUS_LABELS[s.status] ?? s.status,
            count: parseInt(s.change_count) || 0,
            color: STATUS_COLORS[s.status] ?? '#9ca3af',
        }));

    if (!chartData.length) return null;

    const chartH = Math.max(chartData.length * 48, 160);

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                    <BarChart3 size={14} className="text-purple-500" />
                    Changes by status type
                </h2>
            </div>
            <div className="p-6">
                <div style={{ height: `${chartH}px` }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            layout="vertical"
                            margin={{ top: 0, right: 24, left: 8, bottom: 0 }}
                            barCategoryGap="28%"
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                            <XAxis
                                type="number"
                                allowDecimals={false}
                                tick={{ fontSize: 11, fill: '#9ca3af' }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={140}
                                tick={{ fontSize: 11, fill: '#6b7280' }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                content={({ active, payload, label }) => {
                                    if (!active || !payload?.length) return null;
                                    return (
                                        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
                                            <p className="font-bold text-gray-700 mb-1">{label}</p>
                                            <div className="flex justify-between gap-6">
                                                <span className="text-gray-500">Changes</span>
                                                <span className="font-bold text-gray-800">{payload[0].value}</span>
                                            </div>
                                        </div>
                                    );
                                }}
                                cursor={{ fill: '#f9fafb' }}
                            />
                            <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={28}>
                                {chartData.map((entry, i) => (
                                    <Cell key={i} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

// Summary table — changes per status with unique booking count
const SummaryTable: React.FC<{ summary: AuditSummaryByStatus[] }> = ({ summary }) => {
    const ordered = [...summary].sort((a, b) => parseInt(b.change_count) - parseInt(a.change_count));
    const totalChanges = ordered.reduce((s, r) => s + parseInt(r.change_count), 0);

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                    <ClipboardList size={14} className="text-purple-500" />
                    Status change summary
                </h2>
                <span className="text-[10px] text-gray-400 font-medium">{ordered.length} statuses</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50/80 border-b border-gray-100">
                            <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3">Status</th>
                            <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Changes</th>
                            <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Share</th>
                            <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3">Unique bookings</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {ordered.map(row => {
                            const count = parseInt(row.change_count) || 0;
                            const pct   = totalChanges ? ((count / totalChanges) * 100) : 0;
                            const color = STATUS_COLORS[row.status] ?? '#9ca3af';
                            return (
                                <tr key={row.status} className="hover:bg-gray-50/60 transition-colors">
                                    <td className="px-6 py-3">
                                        <StatusBadge status={row.status} />
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-gray-800">
                                        {fmt(count)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <div className="w-16 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full"
                                                    style={{ width: `${pct}%`, background: color }}
                                                />
                                            </div>
                                            <span className="text-xs font-bold text-gray-700 w-10 text-right">
                                                {pct.toFixed(1)}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3 text-right text-gray-600 font-medium">
                                        {fmt(row.unique_bookings_affected)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr className="border-t-2 border-gray-100 bg-purple-50/30">
                            <td className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-gray-500">Total</td>
                            <td className="px-4 py-3 text-right font-extrabold text-purple-700 text-base">{fmt(totalChanges)}</td>
                            <td className="px-4 py-3 text-right font-extrabold text-purple-700 text-base">100%</td>
                            <td className="px-6 py-3 text-right text-gray-400">—</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};

// Pagination controls
const Pagination: React.FC<{
    pagination: AuditPagination;
    onPage:     (p: number) => void;
}> = ({ pagination, onPage }) => {
    const { page, total_pages, total_records, limit } = pagination;
    const from = (page - 1) * limit + 1;
    const to   = Math.min(page * limit, total_records);

    if (total_pages <= 1) return null;

    // Generate page numbers to show: always show first, last, current ±1, with gaps
    const pages: (number | '…')[] = [];
    const addPage = (p: number) => {
        if (!pages.includes(p) && p >= 1 && p <= total_pages) pages.push(p);
    };
    addPage(1);
    addPage(page - 1);
    addPage(page);
    addPage(page + 1);
    addPage(total_pages);

    const sorted = (pages as number[]).sort((a, b) => a - b);
    const withGaps: (number | '…')[] = [];
    sorted.forEach((p, i) => {
        if (i > 0 && (p as number) - (sorted[i - 1] as number) > 1) withGaps.push('…');
        withGaps.push(p);
    });

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-4 flex items-center justify-between gap-4 flex-wrap print:hidden">
            <span className="text-xs text-gray-500">
                Showing <span className="font-bold text-gray-800">{fmt(from)}–{fmt(to)}</span> of{' '}
                <span className="font-bold text-gray-800">{fmt(total_records)}</span> records
            </span>

            <div className="flex items-center gap-1">
                <button
                    onClick={() => onPage(page - 1)}
                    disabled={page <= 1}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                    <ChevronLeft size={16} className="text-gray-600" />
                </button>

                {withGaps.map((p, i) =>
                    p === '…' ? (
                        <span key={`gap-${i}`} className="px-2 text-gray-400 text-sm">…</span>
                    ) : (
                        <button
                            key={p}
                            onClick={() => onPage(p as number)}
                            className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                                p === page
                                    ? 'bg-aswenna-green text-white shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {p}
                        </button>
                    )
                )}

                <button
                    onClick={() => onPage(page + 1)}
                    disabled={page >= total_pages}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                    <ChevronRight size={16} className="text-gray-600" />
                </button>
            </div>
        </div>
    );
};

// Empty state
const EmptyState: React.FC<{ hasRun: boolean }> = ({ hasRun }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <FileBarChart size={24} className="text-gray-300" />
        </div>
        <p className="text-sm font-bold text-gray-400">
            {hasRun ? 'No changes found for the selected filters.' : 'Set your filters and click Run Report.'}
        </p>
        <p className="text-xs text-gray-300 mt-1">
            {hasRun ? 'Try widening the date range or removing filters.' : 'Results will appear here.'}
        </p>
    </div>
);

const SkeletonCards = () => (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 h-24 animate-pulse">
                <div className="w-24 h-3 bg-gray-100 rounded mb-3" />
                <div className="w-16 h-6 bg-gray-100 rounded" />
            </div>
        ))}
    </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const AuditLogReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<AuditLogFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<AuditLogResponse | null>(null);

    // ── Filter + page helpers ───────────────────────────────────────────────

    const handleChange = useCallback((key: keyof AuditLogFilters, value: string | number) => {
        // Any filter change resets to page 1
        setFilters(prev => ({ ...prev, [key]: value, ...(key !== 'page' ? { page: 1 } : {}) }));
    }, []);

    const handleReset = useCallback(() => {
        setFilters(DEFAULT_FILTERS);
        setResponse(null);
        setHasRun(false);
    }, []);

    // ── Fetch — called both on Run Report and on page change ────────────────

    const fetchData = useCallback(async (filtersToUse: AuditLogFilters) => {
        if (!filtersToUse.start_date || !filtersToUse.end_date) {
            toast.error('Please select a start and end date.');
            return;
        }
        setLoading(true);
        try {
            const params: Record<string, string | number> = {
                start_date: filtersToUse.start_date,
                end_date:   filtersToUse.end_date,
                page:       filtersToUse.page,
                limit:      filtersToUse.limit,
            };
            if (filtersToUse.status)             params.status             = filtersToUse.status;
            if (filtersToUse.changed_by_user_id) params.changed_by_user_id = filtersToUse.changed_by_user_id;
            if (filtersToUse.booking_id)         params.booking_id         = filtersToUse.booking_id;

            const res = await api.get('/mis/bookings/audit-log', { params });
            setResponse(res.data as AuditLogResponse);
            setHasRun(true);
        } catch (err: unknown) {
            toast.error( 'Failed to load audit log data.');
        } finally {
            setLoading(false);
        }
    }, []);

    const handleApply = useCallback(() => {
        const reset = { ...filters, page: 1 };
        setFilters(reset);
        fetchData(reset);
    }, [filters, fetchData]);

    const handlePage = useCallback((newPage: number) => {
        const updated = { ...filters, page: newPage };
        setFilters(updated);
        fetchData(updated);
        // Scroll log table into view smoothly
        document.getElementById('audit-log-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [filters, fetchData]);

    // ── Derived ─────────────────────────────────────────────────────────────

    const rows       = response?.data              ?? [];
    const summary    = response?.summary_by_status ?? [];
    const pagination = response?.pagination;

    const totalChanges       = useMemo(() => summary.reduce((s, r) => s + parseInt(r.change_count), 0), [summary]);
    const uniqueBookings     = useMemo(() => {
        // unique_bookings_affected is per status — approximate total as max (exact needs dedup server-side)
        return summary.reduce((s, r) => s + parseInt(r.unique_bookings_affected), 0);
    }, [summary]);
    const mostChangedStatus  = useMemo(() =>
        summary.length ? summary.reduce((a, b) =>
            parseInt(b.change_count) > parseInt(a.change_count) ? b : a
        ) : null,
    [summary]);

    // ── Render ──────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-gray-50/60">

            {/* ── Page header ── */}
            <div className="bg-white border-b border-gray-100 print:hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-5">
                    <div className="flex items-center justify-between gap-4 flex-wrap">

                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => router.back()}
                                className="p-2 hover:bg-gray-100 rounded-full transition"
                            >
                                <ArrowLeft size={20} className="text-gray-600" />
                            </button>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">
                                    MIS Reports / Bookings
                                </p>
                                <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                                    <ClipboardList size={20} className="text-purple-500" />
                                    Status Change Audit Log
                                </h1>
                            </div>
                        </div>

                        {response && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => exportCSV(rows, summary, filters)}
                                    className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm"
                                >
                                    <Download size={15} />
                                    Export CSV
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm"
                                >
                                    <Printer size={15} />
                                    Print
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Print header ── */}
            <div className="hidden print:block px-8 pt-8 pb-4">
                <h1 className="text-2xl font-bold text-gray-900">Status Change Audit Log</h1>
                <p className="text-sm text-gray-500 mt-1">
                    {filters.start_date} — {filters.end_date} &nbsp;|&nbsp;
                    Page {filters.page} &nbsp;|&nbsp;
                    Generated: {new Date().toLocaleString('en-LK')}
                    {filters.status    && ` | Status: ${STATUS_LABELS[filters.status] ?? filters.status}`}
                    {filters.booking_id && ` | Booking: ${filters.booking_id}`}
                </p>
            </div>

            {/* ── Layout ── */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">

                    {/* Sidebar */}
                    <div className="w-full lg:w-72 flex-shrink-0 space-y-3">
                        <AuditLogFiltersPanel
                            filters={filters}
                            loading={loading}
                            onChange={handleChange}
                            onApply={handleApply}
                            onReset={handleReset}
                        />

                        {hasRun && response && (
                            <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 text-xs print:hidden">
                                <p className="flex items-center gap-1 font-bold text-purple-800 mb-1">
                                    <Info size={11} /> Applied filters
                                </p>
                                <p className="text-purple-700">{filters.start_date} → {filters.end_date}</p>
                                {filters.status && (
                                    <p className="text-purple-700">Status: {STATUS_LABELS[filters.status] ?? filters.status}</p>
                                )}
                                {filters.changed_by_user_id && (
                                    <p className="text-purple-700 truncate">User: {filters.changed_by_user_id}</p>
                                )}
                                {filters.booking_id && (
                                    <p className="text-purple-700 truncate">Booking: {filters.booking_id}</p>
                                )}
                                <p className="text-purple-600 mt-1">
                                    {fmt(pagination?.total_records)} record{pagination?.total_records !== 1 ? 's' : ''} found
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {/* KPI cards */}
                        {response ? (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <KpiCard
                                    label="Total changes"
                                    value={fmt(pagination?.total_records)}
                                    sub={`${fmt(totalChanges)} in this page batch`}
                                    icon={<Hash size={18} />}
                                    iconBg="bg-purple-50"
                                    iconColor="text-purple-600"
                                />
                                <KpiCard
                                    label="Unique bookings"
                                    value={fmt(uniqueBookings)}
                                    sub="affected in period"
                                    icon={<ClipboardList size={18} />}
                                    iconBg="bg-blue-50"
                                    iconColor="text-blue-600"
                                />
                                <KpiCard
                                    label="Most changed status"
                                    value={mostChangedStatus ? (STATUS_LABELS[mostChangedStatus.status] ?? mostChangedStatus.status) : '—'}
                                    sub={mostChangedStatus ? `${fmt(mostChangedStatus.change_count)} changes` : undefined}
                                    icon={<BarChart3 size={18} />}
                                    iconBg="bg-amber-50"
                                    iconColor="text-amber-600"
                                />
                                <KpiCard
                                    label="Total pages"
                                    value={fmt(pagination?.total_pages)}
                                    sub={`${fmt(pagination?.limit)} records per page`}
                                    icon={<Clock size={18} />}
                                    iconBg="bg-gray-50"
                                    iconColor="text-gray-500"
                                />
                            </div>
                        ) : (
                            !loading && !hasRun && <SkeletonCards />
                        )}

                        {/* Summary chart + table side by side */}
                        {summary.length > 0 && (
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                <SummaryChart summary={summary} />
                                <SummaryTable summary={summary} />
                            </div>
                        )}

                        {/* Main log table */}
                        <div
                            id="audit-log-table"
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                    <ShieldCheck size={14} className="text-purple-500" />
                                    Audit log
                                    {pagination && (
                                        <span className="text-gray-400 normal-case font-normal">
                                            — page {pagination.page} of {pagination.total_pages}
                                        </span>
                                    )}
                                </h2>
                                <span className="text-[10px] text-gray-400 font-medium print:hidden">
                                    {rows.length} row{rows.length !== 1 ? 's' : ''} on this page
                                </span>
                            </div>

                            {loading ? (
                                <div className="h-64 flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-3 text-gray-400">
                                        <span className="w-8 h-8 border-2 border-gray-200 border-t-purple-500 rounded-full animate-spin" />
                                        <span className="text-sm">Loading audit log…</span>
                                    </div>
                                </div>
                            ) : rows.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3 whitespace-nowrap">Date / Time</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3 whitespace-nowrap">Status set to</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3 whitespace-nowrap">Changed by</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3 whitespace-nowrap">Role</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3 whitespace-nowrap">Booking ID</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3 whitespace-nowrap">Current status</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3 whitespace-nowrap print:hidden">History ID</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map((row) => {
                                                const { date, time } = fmtDateTime(row.change_time);
                                                return (
                                                    <tr
                                                        key={row.history_id}
                                                        className="hover:bg-purple-50/20 transition-colors"
                                                    >
                                                        {/* Date + time stacked */}
                                                        <td className="px-6 py-3 whitespace-nowrap">
                                                            <p className="text-xs font-bold text-gray-700">{date}</p>
                                                            <p className="text-[10px] text-gray-400 font-mono">{time}</p>
                                                        </td>

                                                        {/* New status badge */}
                                                        <td className="px-4 py-3">
                                                            <StatusBadge status={row.new_status} />
                                                        </td>

                                                        {/* Changed by — name + email stacked */}
                                                        <td className="px-4 py-3">
                                                            {row.changed_by_name ? (
                                                                <>
                                                                    <p className="text-xs font-bold text-gray-700 whitespace-nowrap">
                                                                        {row.changed_by_name}
                                                                    </p>
                                                                    <p className="text-[10px] text-gray-400 whitespace-nowrap">
                                                                        {row.changed_by_email ?? ''}
                                                                    </p>
                                                                </>
                                                            ) : (
                                                                <span className="text-xs text-gray-300 italic">System</span>
                                                            )}
                                                        </td>

                                                        {/* Role badge */}
                                                        <td className="px-4 py-3">
                                                            <RoleBadge role={row.changed_by_role} />
                                                        </td>

                                                        {/* Booking ID — copyable */}
                                                        <td className="px-4 py-3">
                                                            <CopyUUID uuid={row.booking_id} />
                                                        </td>

                                                        {/* Current booking status (may differ from change) */}
                                                        <td className="px-4 py-3">
                                                            {row.current_booking_status
                                                                ? <StatusBadge status={row.current_booking_status} />
                                                                : <span className="text-xs text-gray-300">—</span>
                                                            }
                                                        </td>

                                                        {/* History ID — copyable, print hidden */}
                                                        <td className="px-6 py-3 print:hidden">
                                                            <CopyUUID uuid={row.history_id} />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <EmptyState hasRun={hasRun} />
                            )}
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.total_pages > 1 && (
                            <Pagination pagination={pagination} onPage={handlePage} />
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuditLogReport;