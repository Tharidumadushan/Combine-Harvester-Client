'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft,
    BarChart3,
    Download,
    Printer,
    Users,
    Tractor,
    Receipt,
    TrendingUp,
    CalendarDays,
    Info,
    FileBarChart,
    CircleDot,
} from 'lucide-react';

import api from '@/services/api';
import BookingVolumeFiltersPanel from './BookingVolumeFilters';
import BookingVolumeChart, { STATUS_COLORS, STATUS_LABELS } from './BookingVolumeChart';
import {
    BookingVolumeFilters,
    BookingVolumeResponse,
    BookingVolumeSummary,
    BookingVolumeRow,
    ReportPeriod,
    BookingStatus,
} from './bookingVolume.types';

// ─── Constants ────────────────────────────────────────────────────────────────

const today    = new Date().toISOString().split('T')[0];
const threeAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const DEFAULT_FILTERS: BookingVolumeFilters = {
    start_date:     threeAgo,
    end_date:       today,
    period:         'month',
    booking_status: '',
    harvester_id:   '',
    farmer_id:      '',
};

// Status display config — maps API summary keys → display metadata
const STATUS_CHIP_CONFIG: {
    summaryKey: keyof BookingVolumeSummary;
    status:     BookingStatus;
    label:      string;
}[] = [
    { summaryKey: 'requested',          status: 'REQUESTED',           label: 'Requested'           },
    { summaryKey: 'confirmed',          status: 'CONFIRMED',           label: 'Confirmed'           },
    { summaryKey: 'in_progress',        status: 'IN_PROGRESS',         label: 'In Progress'         },
    { summaryKey: 'completed',          status: 'COMPLETED',           label: 'Completed'           },
    { summaryKey: 'rejected',           status: 'REJECTED',            label: 'Rejected'            },
    { summaryKey: 'cancelled_by_farmer', status: 'CANCELLED_BY_FARMER', label: 'Cancelled (Farmer)' },
    { summaryKey: 'cancelled_by_owner', status: 'CANCELLED_BY_OWNER',  label: 'Cancelled (Owner)'  },
];

// ─── Formatters ───────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num)
        ? '—'
        : num.toLocaleString('en-LK', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

const fmtCurrency = (n: string | number | undefined) => `LKR ${fmt(n, 2)}`;

const periodLabel = (iso: string, period: ReportPeriod): string => {
    const d = new Date(iso);
    switch (period) {
        case 'day':     return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        case 'week':    return `Week of ${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`;
        case 'month':   return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
        case 'quarter': return `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`;
        case 'year':    return String(d.getFullYear());
        default:        return iso;
    }
};

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (
    rows:    BookingVolumeRow[],
    summary: BookingVolumeSummary,
    filters: BookingVolumeFilters,
    period:  ReportPeriod,
) => {
    const headers = ['Period', 'Status', 'Booking Count', 'Total Cost (LKR)', 'Avg Cost (LKR)'];
    const lines   = rows.map(r =>
        [periodLabel(r.period, period), r.booking_status,
         r.booking_count, r.total_cost, r.avg_cost].join(',')
    );
    const summaryLines = [
        '',
        '── Summary ──',
        `Total Bookings,${summary.total_bookings}`,
        `Unique Farmers,${summary.unique_farmers}`,
        `Unique Harvesters,${summary.unique_harvesters}`,
        `Total Revenue (LKR),${summary.total_revenue}`,
        `Avg Cost (LKR),${summary.avg_cost}`,
        '',
        '── By Status ──',
        ...STATUS_CHIP_CONFIG.map(c =>
            `${c.label},${summary[c.summaryKey] ?? 0}`
        ),
        '',
        `Date Range,${filters.start_date} to ${filters.end_date}`,
        `Grouped by,${period}`,
    ];

    const csv  = [headers.join(','), ...lines, ...summaryLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `booking-volume_${filters.start_date}_${filters.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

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
            <p className="text-2xl font-extrabold text-gray-900 leading-none truncate">{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
    </div>
);

// Status badge — used in the table
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const color = STATUS_COLORS[status] ?? '#9ca3af';
    const label = STATUS_LABELS[status] ?? status;
    return (
        <span
            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap"
            style={{
                background: `${color}18`,
                color,
            }}
        >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
            {label}
        </span>
    );
};

// Seven-status chip row — shows count per status with colour dot
const StatusChips: React.FC<{ summary: BookingVolumeSummary }> = ({ summary }) => (
    <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2">
        {STATUS_CHIP_CONFIG.map(({ summaryKey, status, label }) => {
            const count = parseInt(String(summary[summaryKey] ?? '0')) || 0;
            const color = STATUS_COLORS[status];
            return (
                <div
                    key={status}
                    className="bg-white rounded-xl border border-gray-100 shadow-sm px-3 py-2.5 flex flex-col gap-1"
                >
                    <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide leading-tight">
                            {label}
                        </span>
                    </div>
                    <span className="text-lg font-extrabold text-gray-800">{fmt(count)}</span>
                </div>
            );
        })}
    </div>
);

// Lifecycle progress bar — shows the positive-outcome funnel visually
const LifecycleBar: React.FC<{ summary: BookingVolumeSummary }> = ({ summary }) => {
    const total = parseInt(summary.total_bookings) || 1;

    const segments: { key: keyof BookingVolumeSummary; status: BookingStatus; label: string }[] = [
        { key: 'requested',           status: 'REQUESTED',           label: 'Requested'     },
        { key: 'confirmed',           status: 'CONFIRMED',           label: 'Confirmed'     },
        { key: 'in_progress',         status: 'IN_PROGRESS',         label: 'In Progress'   },
        { key: 'completed',           status: 'COMPLETED',           label: 'Completed'     },
        { key: 'rejected',            status: 'REJECTED',            label: 'Rejected'      },
        { key: 'cancelled_by_farmer', status: 'CANCELLED_BY_FARMER', label: 'Cxl Farmer'   },
        { key: 'cancelled_by_owner',  status: 'CANCELLED_BY_OWNER',  label: 'Cxl Owner'    },
    ];

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1.5">
                <CircleDot size={11} className="text-aswenna-green" />
                Booking lifecycle distribution
            </p>

            {/* Proportional segmented bar */}
            <div className="flex h-3 rounded-full overflow-hidden gap-px mb-4">
                {segments.map(({ key, status }) => {
                    const val = parseInt(String(summary[key] ?? '0')) || 0;
                    const w   = (val / total) * 100;
                    return w > 0 ? (
                        <div
                            key={key}
                            className="h-full transition-all duration-700"
                            style={{ width: `${w}%`, background: STATUS_COLORS[status] }}
                            title={`${STATUS_LABELS[status]}: ${val}`}
                        />
                    ) : null;
                })}
            </div>

            {/* Legend row */}
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {segments.map(({ key, status, label }) => {
                    const val  = parseInt(String(summary[key] ?? '0')) || 0;
                    const pct  = total ? ((val / total) * 100).toFixed(1) : '0.0';
                    const color = STATUS_COLORS[status];
                    return (
                        <div key={key} className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                            <span className="text-[11px] text-gray-500">{label}</span>
                            <span className="text-[11px] font-bold text-gray-700">{pct}%</span>
                        </div>
                    );
                })}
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
            {hasRun ? 'No data found for the selected filters.' : 'Set your filters and click Run Report.'}
        </p>
        <p className="text-xs text-gray-300 mt-1">
            {hasRun ? 'Try widening the date range or removing status filter.' : 'Results will appear here.'}
        </p>
    </div>
);

// Skeleton cards shown before first run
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

const BookingVolumeReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<BookingVolumeFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<BookingVolumeResponse | null>(null);

    // ── Filter helpers ──────────────────────────────────────────────────────

    const handleChange = useCallback((key: keyof BookingVolumeFilters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleReset = useCallback(() => {
        setFilters(DEFAULT_FILTERS);
        setResponse(null);
        setHasRun(false);
    }, []);

    // ── Fetch ───────────────────────────────────────────────────────────────

    const handleApply = useCallback(async () => {
        if (!filters.start_date || !filters.end_date) {
            toast.error('Please select a start and end date.');
            return;
        }
        setLoading(true);
        try {
            const params: Record<string, string> = {
                start_date: filters.start_date,
                end_date:   filters.end_date,
                period:     filters.period,
            };
            if (filters.booking_status) params.booking_status = filters.booking_status;
            if (filters.harvester_id)   params.harvester_id   = filters.harvester_id;
            if (filters.farmer_id)      params.farmer_id      = filters.farmer_id;

            const res = await api.get('/mis/bookings/volume', { params });
            setResponse(res.data as BookingVolumeResponse);
            setHasRun(true);
        } catch {
            toast.error( 'Failed to load booking data.');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // ── Derived ─────────────────────────────────────────────────────────────

    const summary = response?.summary;
    const rows    = response?.data ?? [];

    // Completion rate for the KPI sub-text
    const completionRate = useMemo(() => {
        if (!summary) return null;
        const total     = parseInt(summary.total_bookings) || 0;
        const completed = parseInt(summary.completed) || 0;
        if (!total) return null;
        return `${((completed / total) * 100).toFixed(1)}% completion rate`;
    }, [summary]);

    // Total cancellations (both types combined)
    const totalCancelled = useMemo(() => {
        if (!summary) return '—';
        const byFarmer = parseInt(summary.cancelled_by_farmer) || 0;
        const byOwner  = parseInt(summary.cancelled_by_owner)  || 0;
        return fmt(byFarmer + byOwner);
    }, [summary]);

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
                                    <BarChart3 size={20} className="text-aswenna-green" />
                                    Booking Volume Over Time
                                </h1>
                            </div>
                        </div>

                        {response && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => exportCSV(rows, summary!, filters, response.period_used)}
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
                <h1 className="text-2xl font-bold text-gray-900">Booking Volume Over Time</h1>
                <p className="text-sm text-gray-500 mt-1">
                    {filters.start_date} — {filters.end_date} &nbsp;|&nbsp;
                    Grouped by {filters.period} &nbsp;|&nbsp;
                    Generated: {new Date().toLocaleString('en-LK')}
                    {filters.booking_status && ` | Status: ${STATUS_LABELS[filters.booking_status]}`}
                </p>
            </div>

            {/* ── Layout ── */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">

                    {/* Sidebar */}
                    <div className="w-full lg:w-72 flex-shrink-0 space-y-3">
                        <BookingVolumeFiltersPanel
                            filters={filters}
                            loading={loading}
                            onChange={handleChange}
                            onApply={handleApply}
                            onReset={handleReset}
                        />

                        {hasRun && response && (
                            <div className="bg-aswenna-green/5 border border-aswenna-green/20 rounded-xl p-3 text-xs text-aswenna-navy print:hidden">
                                <p className="flex items-center gap-1 font-bold mb-1">
                                    <Info size={11} /> Applied filters
                                </p>
                                <p className="text-gray-500">{filters.start_date} → {filters.end_date}</p>
                                <p className="text-gray-500">Grouped by {response.period_used}</p>
                                {filters.booking_status && (
                                    <p className="text-gray-500">Status: {STATUS_LABELS[filters.booking_status]}</p>
                                )}
                                {filters.harvester_id && (
                                    <p className="text-gray-500 truncate">Harvester: {filters.harvester_id}</p>
                                )}
                                {filters.farmer_id && (
                                    <p className="text-gray-500 truncate">Farmer: {filters.farmer_id}</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {/* KPI cards */}
                        {summary ? (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <KpiCard
                                    label="Total bookings"
                                    value={fmt(summary.total_bookings)}
                                    sub={completionRate ?? `${fmt(summary.completed)} completed`}
                                    icon={<CalendarDays size={18} />}
                                    iconBg="bg-blue-50"
                                    iconColor="text-blue-600"
                                />
                                <KpiCard
                                    label="Total revenue"
                                    value={fmtCurrency(summary.total_revenue)}
                                    sub={`Avg ${fmtCurrency(summary.avg_cost)} / booking`}
                                    icon={<Receipt size={18} />}
                                    iconBg="bg-aswenna-green/10"
                                    iconColor="text-aswenna-green"
                                />
                                <KpiCard
                                    label="Unique farmers"
                                    value={fmt(summary.unique_farmers)}
                                    sub="in this period"
                                    icon={<Users size={18} />}
                                    iconBg="bg-amber-50"
                                    iconColor="text-amber-600"
                                />
                                <KpiCard
                                    label="Unique harvesters"
                                    value={fmt(summary.unique_harvesters)}
                                    sub="in this period"
                                    icon={<Tractor size={18} />}
                                    iconBg="bg-purple-50"
                                    iconColor="text-purple-600"
                                />
                            </div>
                        ) : (
                            !loading && !hasRun && <SkeletonCards />
                        )}

                        {/* All-7-status chip row */}
                        {summary && <StatusChips summary={summary} />}

                        {/* Lifecycle distribution bar */}
                        {summary && <LifecycleBar summary={summary} />}

                        {/* Chart */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                    <TrendingUp size={14} className="text-aswenna-green" />
                                    Bookings by period
                                </h2>
                                {response && (
                                    <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100 font-medium">
                                        {rows.length} data point{rows.length !== 1 ? 's' : ''}
                                    </span>
                                )}
                            </div>
                            <div className="p-6">
                                {loading ? (
                                    <div className="h-80 flex items-center justify-center">
                                        <div className="flex flex-col items-center gap-3 text-gray-400">
                                            <span className="w-8 h-8 border-2 border-gray-200 border-t-aswenna-green rounded-full animate-spin" />
                                            <span className="text-sm">Loading chart data…</span>
                                        </div>
                                    </div>
                                ) : rows.length > 0 ? (
                                    <BookingVolumeChart data={rows} period={response!.period_used} />
                                ) : (
                                    <EmptyState hasRun={hasRun} />
                                )}
                            </div>
                        </div>

                        {/* Data table */}
                        {rows.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-aswenna-green" />
                                        Raw data
                                    </h2>
                                    <span className="text-[10px] text-gray-400 font-medium">{rows.length} rows</span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3">Period</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Status</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Bookings</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Total cost</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3">Avg cost</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map((row, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                                                    <td className="px-6 py-3 text-gray-700 font-medium whitespace-nowrap">
                                                        {periodLabel(row.period, response!.period_used)}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <StatusBadge status={row.booking_status} />
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-bold text-gray-800">
                                                        {fmt(row.booking_count)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-gray-600 font-medium">
                                                        {fmtCurrency(row.total_cost)}
                                                    </td>
                                                    <td className="px-6 py-3 text-right text-gray-600">
                                                        {fmtCurrency(row.avg_cost)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>

                                        {/* Totals footer */}
                                        {summary && (
                                            <tfoot>
                                                <tr className="border-t-2 border-gray-100 bg-aswenna-green/5">
                                                    <td className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-gray-500" colSpan={2}>
                                                        Total
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-extrabold text-aswenna-navy text-base">
                                                        {fmt(summary.total_bookings)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-extrabold text-aswenna-navy text-base">
                                                        {fmtCurrency(summary.total_revenue)}
                                                    </td>
                                                    <td className="px-6 py-3 text-right font-extrabold text-aswenna-navy text-base">
                                                        {fmtCurrency(summary.avg_cost)}
                                                    </td>
                                                </tr>
                                            </tfoot>
                                        )}
                                    </table>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingVolumeReport;