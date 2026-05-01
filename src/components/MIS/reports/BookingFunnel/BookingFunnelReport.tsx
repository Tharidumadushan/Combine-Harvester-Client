'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft,
    TrendingUp,
    Download,
    Printer,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    ArrowRight,
    Info,
    FileBarChart,
    BarChart3,
    Target,
    ThumbsDown,
    Ban,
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
import BookingFunnelFiltersPanel from './BookingFunnelFilters';
import {
    FunnelFilters,
    FunnelResponse,
    FunnelRow,
    FunnelRates,
} from './bookingFunnel.types';

// Import shared colour/label maps from Report 1
import { STATUS_COLORS, STATUS_LABELS } from '../BookingVolume/BookingVolumeChart';

// ─── Constants ────────────────────────────────────────────────────────────────

const today    = new Date().toISOString().split('T')[0];
const threeAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const DEFAULT_FILTERS: FunnelFilters = {
    start_date:   threeAgo,
    end_date:     today,
    harvester_id: '',
    farmer_id:    '',
};

// Lifecycle display order for the funnel visual
const FUNNEL_ORDER = [
    'REQUESTED',
    'CONFIRMED',
    'IN_PROGRESS',
    'COMPLETED',
    'REJECTED',
    'CANCELLED_BY_FARMER',
    'CANCELLED_BY_OWNER',
] as const;

// ─── Formatters ───────────────────────────────────────────────────────────────

const fmt = (n: string | number | null | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
    });
};

const fmtPct = (n: number | null | undefined): string =>
    n == null ? '—' : `${n.toFixed(1)}%`;

const fmtCurrency = (n: string | number | null | undefined) =>
    `LKR ${fmt(n, 2)}`;

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (
    rows:    FunnelRow[],
    rates:   FunnelRates,
    filters: FunnelFilters,
) => {
    const headers = ['Status', 'Count', 'Percentage (%)', 'Total Cost (LKR)', 'Avg Cost (LKR)'];
    const lines   = rows.map(r =>
        [STATUS_LABELS[r.status] ?? r.status,
         r.count, r.percentage, r.total_cost, r.avg_cost].join(',')
    );
    const rateLines = [
        '',
        '── Conversion Rates ──',
        `Request to Confirm,${rates.request_to_confirm_rate ?? '—'}%`,
        `Confirm to In Progress,${rates.confirm_to_inprogress_rate ?? '—'}%`,
        `In Progress to Complete,${rates.inprogress_to_complete_rate ?? '—'}%`,
        `Confirm to Complete (direct),${rates.confirm_to_complete_rate ?? '—'}%`,
        `Overall Completion Rate,${rates.overall_completion_rate ?? '—'}%`,
        `Rejection Rate,${rates.rejection_rate ?? '—'}%`,
        `Cancelled by Farmer Rate,${rates.cancelled_by_farmer_rate ?? '—'}%`,
        `Cancelled by Owner Rate,${rates.cancelled_by_owner_rate ?? '—'}%`,
        `Combined Cancellation Rate,${rates.cancellation_rate ?? '—'}%`,
        '',
        `Date Range,${filters.start_date} to ${filters.end_date}`,
    ];
    const csv  = [headers.join(','), ...lines, ...rateLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `booking-funnel_${filters.start_date}_${filters.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

// Rate card — one large conversion metric with colour and icon
interface RateCardProps {
    label:    string;
    value:    string;
    sub?:     string;
    icon:     React.ReactNode;
    iconBg:   string;
    iconColor: string;
    barColor: string;
    pct:      number | null;
}

const RateCard: React.FC<RateCardProps> = ({
    label, value, sub, icon, iconBg, iconColor, barColor, pct,
}) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-start justify-between mb-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBg} ${iconColor}`}>
                {icon}
            </div>
            <span className="text-2xl font-extrabold text-gray-900">{value}</span>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 mb-3">{sub}</p>}
        {/* Progress fill bar */}
        <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
            <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(pct ?? 0, 100)}%`, background: barColor }}
            />
        </div>
    </div>
);

// Status badge (same pattern as Report 1)
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const color = STATUS_COLORS[status] ?? '#9ca3af';
    const label = STATUS_LABELS[status] ?? status;
    return (
        <span
            className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap"
            style={{ background: `${color}18`, color }}
        >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
            {label}
        </span>
    );
};

// Custom horizontal bar tooltip
const BarTooltip: React.FC<{ active?: boolean; payload?: unknown[]; label?: string }> = ({
    active, payload, label,
}) => {
    if (!active || !payload?.length) return null;
    const row = payload[0];
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs min-w-[180px]">
            <p className="font-bold text-gray-700 mb-1">{label}</p>
            <div className="flex justify-between gap-6">
                <span className="text-gray-500">Count</span>
                {/* <span className="font-bold text-gray-800">{row.value}</span> */}
            </div>
        </div>
    );
};

// Funnel visual — stacked proportional horizontal bar for lifecycle overview
const FunnelBar: React.FC<{ rows: FunnelRow[] }> = ({ rows }) => {
    const total = rows.reduce((s, r) => s + parseInt(r.count), 0) || 1;
    const ordered = FUNNEL_ORDER.map(s => rows.find(r => r.status === s)).filter(Boolean) as FunnelRow[];

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">
                Booking distribution — all statuses
            </p>

            {/* Proportional segmented bar */}
            <div className="flex h-8 rounded-xl overflow-hidden gap-px mb-5">
                {ordered.map(r => {
                    const pct = (parseInt(r.count) / total) * 100;
                    if (pct === 0) return null;
                    return (
                        <div
                            key={r.status}
                            className="h-full flex items-center justify-center text-white text-[10px] font-bold transition-all duration-700 overflow-hidden"
                            style={{ width: `${pct}%`, background: STATUS_COLORS[r.status] }}
                            title={`${STATUS_LABELS[r.status]}: ${r.count} (${pct.toFixed(1)}%)`}
                        >
                            {pct > 6 ? `${pct.toFixed(0)}%` : ''}
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-2">
                {ordered.map(r => {
                    const color = STATUS_COLORS[r.status];
                    const pct   = ((parseInt(r.count) / total) * 100).toFixed(1);
                    return (
                        <div key={r.status} className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: color }} />
                            <span className="text-[11px] text-gray-500 truncate">
                                {STATUS_LABELS[r.status]}
                            </span>
                            <span className="text-[11px] font-bold text-gray-700 ml-auto flex-shrink-0">
                                {pct}%
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// Lifecycle step arrow diagram — shows the positive path with drop-off rates
const LifecycleFlow: React.FC<{ rates: FunnelRates; rows: FunnelRow[] }> = ({ rates, rows }) => {
    const countFor = (s: string) => parseInt(rows.find(r => r.status === s)?.count ?? '0') || 0;

    const steps = [
        {
            status:  'REQUESTED',
            count:   countFor('REQUESTED'),
            rate:    null,
            rateLabel: null,
        },
        {
            status:  'CONFIRMED',
            count:   countFor('CONFIRMED'),
            rate:    rates.request_to_confirm_rate,
            rateLabel: 'Confirm rate',
        },
        {
            status:  'IN_PROGRESS',
            count:   countFor('IN_PROGRESS'),
            rate:    rates.confirm_to_inprogress_rate,
            rateLabel: 'In progress rate',
        },
        {
            status:  'COMPLETED',
            count:   countFor('COMPLETED'),
            rate:    rates.inprogress_to_complete_rate,
            rateLabel: 'Completion rate',
        },
    ];

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-5">
                Positive lifecycle flow
            </p>

            <div className="flex flex-wrap items-center gap-2">
                {steps.map((step, i) => {
                    const color = STATUS_COLORS[step.status];
                    return (
                        <React.Fragment key={step.status}>
                            {/* Conversion arrow between steps */}
                            {i > 0 && (
                                <div className="flex flex-col items-center gap-0.5 px-1">
                                    <span className={`text-[10px] font-bold ${
                                        step.rate == null ? 'text-gray-300'
                                        : step.rate >= 70 ? 'text-green-600'
                                        : step.rate >= 40 ? 'text-amber-500'
                                        : 'text-red-500'
                                    }`}>
                                        {fmtPct(step.rate)}
                                    </span>
                                    <ArrowRight size={14} className="text-gray-300" />
                                    <span className="text-[9px] text-gray-300 whitespace-nowrap">
                                        {step.rateLabel}
                                    </span>
                                </div>
                            )}

                            {/* Step box */}
                            <div
                                className="rounded-xl px-4 py-3 text-center min-w-[90px]"
                                style={{ background: `${color}12`, border: `1.5px solid ${color}30` }}
                            >
                                <p className="text-[10px] font-bold uppercase tracking-wide mb-1"
                                   style={{ color }}>
                                    {STATUS_LABELS[step.status]}
                                </p>
                                <p className="text-xl font-extrabold text-gray-900">
                                    {fmt(step.count)}
                                </p>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>

            {/* Negative outcomes row */}
            <div className="mt-5 pt-4 border-t border-gray-50 flex flex-wrap gap-3">
                {[
                    { status: 'REJECTED',           count: countFor('REJECTED'),            label: 'Rejected'         },
                    { status: 'CANCELLED_BY_FARMER', count: countFor('CANCELLED_BY_FARMER'), label: 'Cxl by Farmer'   },
                    { status: 'CANCELLED_BY_OWNER',  count: countFor('CANCELLED_BY_OWNER'),  label: 'Cxl by Owner'    },
                ].map(({ status, count, label }) => {
                    const color = STATUS_COLORS[status];
                    return (
                        <div
                            key={status}
                            className="rounded-xl px-3 py-2 flex items-center gap-2"
                            style={{ background: `${color}10`, border: `1px solid ${color}25` }}
                        >
                            <Ban size={12} style={{ color }} />
                            <span className="text-[11px] text-gray-500">{label}</span>
                            <span className="text-sm font-extrabold" style={{ color }}>{fmt(count)}</span>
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
            {hasRun ? 'Try widening the date range.' : 'Results will appear here.'}
        </p>
    </div>
);

const SkeletonCards = () => (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 h-28 animate-pulse">
                <div className="w-20 h-3 bg-gray-100 rounded mb-4" />
                <div className="w-16 h-7 bg-gray-100 rounded mb-3" />
                <div className="w-full h-1.5 bg-gray-100 rounded" />
            </div>
        ))}
    </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const BookingFunnelReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<FunnelFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<FunnelResponse | null>(null);

    // ── Filter helpers ──────────────────────────────────────────────────────

    const handleChange = useCallback((key: keyof FunnelFilters, value: string) => {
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
            };
            if (filters.harvester_id) params.harvester_id = filters.harvester_id;
            if (filters.farmer_id)    params.farmer_id    = filters.farmer_id;

            const res = await api.get('/mis/bookings/funnel', { params });
            setResponse(res.data as FunnelResponse);
            setHasRun(true);
        } catch  {
            toast.error( 'Failed to load funnel data.');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // ── Derived ─────────────────────────────────────────────────────────────

    const rows  = response?.data  ?? [];
    const rates = response?.rates ?? {} as FunnelRates;

    // Sort rows into funnel display order, put unknowns at end
    const orderedRows = useMemo(() => {
        const order = FUNNEL_ORDER as readonly string[];
        return [...rows].sort((a, b) => {
            const ai = order.indexOf(a.status);
            const bi = order.indexOf(b.status);
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        });
    }, [rows]);

    // Chart data for the horizontal bar (count per status)
    const chartData = useMemo(() =>
        orderedRows.map(r => ({
            name:  STATUS_LABELS[r.status] ?? r.status,
            count: parseInt(r.count) || 0,
            color: STATUS_COLORS[r.status] ?? '#9ca3af',
        })),
    [orderedRows]);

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
                                    <TrendingUp size={20} className="text-aswenna-green" />
                                    Booking Status Funnel
                                </h1>
                            </div>
                        </div>

                        {response && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => exportCSV(rows, rates, filters)}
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
                <h1 className="text-2xl font-bold text-gray-900">Booking Status Funnel</h1>
                <p className="text-sm text-gray-500 mt-1">
                    {filters.start_date} — {filters.end_date} &nbsp;|&nbsp;
                    Generated: {new Date().toLocaleString('en-LK')}
                </p>
            </div>

            {/* ── Layout ── */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">

                    {/* Sidebar */}
                    <div className="w-full lg:w-72 flex-shrink-0 space-y-3">
                        <BookingFunnelFiltersPanel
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
                                {filters.harvester_id && <p className="text-gray-500 truncate">Harvester: {filters.harvester_id}</p>}
                                {filters.farmer_id    && <p className="text-gray-500 truncate">Farmer: {filters.farmer_id}</p>}
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {/* Rate cards */}
                        {response ? (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <RateCard
                                    label="Overall completion rate"
                                    value={fmtPct(rates.overall_completion_rate)}
                                    sub="Bookings that reach COMPLETED"
                                    icon={<Target size={16} />}
                                    iconBg="bg-green-50"
                                    iconColor="text-green-600"
                                    barColor={STATUS_COLORS.COMPLETED}
                                    pct={rates.overall_completion_rate}
                                />
                                <RateCard
                                    label="Request → Confirm"
                                    value={fmtPct(rates.request_to_confirm_rate)}
                                    sub="Owner acceptance rate"
                                    icon={<CheckCircle2 size={16} />}
                                    iconBg="bg-blue-50"
                                    iconColor="text-blue-600"
                                    barColor={STATUS_COLORS.CONFIRMED}
                                    pct={rates.request_to_confirm_rate}
                                />
                                <RateCard
                                    label="Combined cancellation"
                                    value={fmtPct(rates.cancellation_rate)}
                                    sub={`Farmer ${fmtPct(rates.cancelled_by_farmer_rate)} · Owner ${fmtPct(rates.cancelled_by_owner_rate)}`}
                                    icon={<XCircle size={16} />}
                                    iconBg="bg-red-50"
                                    iconColor="text-red-500"
                                    barColor={STATUS_COLORS.CANCELLED_BY_FARMER}
                                    pct={rates.cancellation_rate}
                                />
                                <RateCard
                                    label="Rejection rate"
                                    value={fmtPct(rates.rejection_rate)}
                                    sub="Declined by harvester owner"
                                    icon={<ThumbsDown size={16} />}
                                    iconBg="bg-orange-50"
                                    iconColor="text-orange-600"
                                    barColor={STATUS_COLORS.REJECTED}
                                    pct={rates.rejection_rate}
                                />
                            </div>
                        ) : (
                            !loading && !hasRun && <SkeletonCards />
                        )}

                        {/* Lifecycle flow diagram */}
                        {response && orderedRows.length > 0 && (
                            <LifecycleFlow rates={rates} rows={orderedRows} />
                        )}

                        {/* Proportional funnel bar */}
                        {response && orderedRows.length > 0 && (
                            <FunnelBar rows={orderedRows} />
                        )}

                        {/* Horizontal bar chart — count per status */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                    <BarChart3 size={14} className="text-aswenna-green" />
                                    Booking count by status
                                </h2>
                                {response && (
                                    <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100 font-medium">
                                        {orderedRows.length} status{orderedRows.length !== 1 ? 'es' : ''}
                                    </span>
                                )}
                            </div>
                            <div className="p-6">
                                {loading ? (
                                    <div className="h-64 flex items-center justify-center">
                                        <div className="flex flex-col items-center gap-3 text-gray-400">
                                            <span className="w-8 h-8 border-2 border-gray-200 border-t-aswenna-green rounded-full animate-spin" />
                                            <span className="text-sm">Loading chart data…</span>
                                        </div>
                                    </div>
                                ) : chartData.length > 0 ? (
                                    <div className="w-full" style={{ height: `${Math.max(chartData.length * 52, 180)}px` }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={chartData}
                                                layout="vertical"
                                                margin={{ top: 0, right: 32, left: 8, bottom: 0 }}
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
                                                    tick={{ fontSize: 11, fill: '#6b7280' }}
                                                    tickLine={false}
                                                    axisLine={false}
                                                    width={130}
                                                />
                                                <Tooltip content={<BarTooltip />} cursor={{ fill: '#f9fafb' }} />
                                                <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={32}>
                                                    {chartData.map((entry, i) => (
                                                        <Cell key={i} fill={entry.color} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <EmptyState hasRun={hasRun} />
                                )}
                            </div>
                        </div>

                        {/* Detail table */}
                        {orderedRows.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-aswenna-green" />
                                        Status breakdown
                                    </h2>
                                    <span className="text-[10px] text-gray-400 font-medium">{orderedRows.length} statuses</span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3">Status</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Count</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Share</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Total cost</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3">Avg cost</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {orderedRows.map((row) => {
                                                const pct    = parseFloat(row.percentage) || 0;
                                                const color  = STATUS_COLORS[row.status] ?? '#9ca3af';
                                                return (
                                                    <tr key={row.status} className="hover:bg-gray-50/60 transition-colors">
                                                        <td className="px-6 py-3">
                                                            <StatusBadge status={row.status} />
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-gray-800">
                                                            {fmt(row.count)}
                                                        </td>
                                                        <td className="px-4 py-3 text-right">
                                                            {/* Inline mini-bar + percentage */}
                                                            <div className="flex items-center justify-end gap-2">
                                                                <div className="w-20 h-1.5 rounded-full bg-gray-100 overflow-hidden">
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
                                                        <td className="px-4 py-3 text-right text-gray-600 font-medium">
                                                            {fmtCurrency(row.total_cost)}
                                                        </td>
                                                        <td className="px-6 py-3 text-right text-gray-500">
                                                            {fmtCurrency(row.avg_cost)}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>

                                        {/* Totals footer */}
                                        <tfoot>
                                            <tr className="border-t-2 border-gray-100 bg-aswenna-green/5">
                                                <td className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-gray-500">
                                                    Total
                                                </td>
                                                <td className="px-4 py-3 text-right font-extrabold text-aswenna-navy text-base">
                                                    {fmt(orderedRows.reduce((s, r) => s + parseInt(r.count), 0))}
                                                </td>
                                                <td className="px-4 py-3 text-right font-extrabold text-aswenna-navy text-base">
                                                    100%
                                                </td>
                                                <td className="px-4 py-3 text-right font-extrabold text-aswenna-navy text-base">
                                                    {fmtCurrency(
                                                        orderedRows.reduce((s, r) => s + parseFloat(r.total_cost || '0'), 0)
                                                    )}
                                                </td>
                                                <td className="px-6 py-3 text-right text-gray-400 text-sm">
                                                    —
                                                </td>
                                            </tr>
                                        </tfoot>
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

export default BookingFunnelReport;