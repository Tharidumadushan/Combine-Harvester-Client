'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft,
    Receipt,
    Download,
    Printer,
    TrendingUp,
    Tractor,
    Users,
    BarChart3,
    Info,
    FileBarChart,
    Layers,
    Zap,
} from 'lucide-react';

import api from '@/services/api';
import RevenueSummaryFiltersPanel from './UserRegistrationsFilters';
import RevenueSummaryChart, { RATE_COLORS } from './UserRegistrationsChart';
import {
    RevenueSummaryFilters,
    RevenueSummaryResponse,
    RevenueSummary,
    RevenueSummaryRow,
    RevenueByRateType,
    ReportPeriod,
} from './userRegistrations.types';
import Error from 'next/error';

// ─── Defaults ─────────────────────────────────────────────────────────────────

const today    = new Date().toISOString().split('T')[0];
const threeAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const DEFAULT_FILTERS: RevenueSummaryFilters = {
    start_date:   threeAgo,
    end_date:     today,
    period:       'month',
    rate_type:    '',
    harvester_id: '',
};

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
    rows:     RevenueSummaryRow[],
    summary:  RevenueSummary,
    byRate:   RevenueByRateType[],
    filters:  RevenueSummaryFilters,
    period:   ReportPeriod,
) => {
    const headers = ['Period', 'Rate Type', 'Bookings', 'Total Revenue (LKR)', 'Avg Cost (LKR)', 'Min Cost (LKR)', 'Max Cost (LKR)'];
    const lines   = rows.map(r =>
        [periodLabel(r.period, period), r.rate_type, r.booking_count,
         r.total_revenue, r.avg_cost, r.min_cost, r.max_cost].join(',')
    );

    const summaryLines = [
        '',
        '── Summary ──',
        `Total Completed Bookings,${summary.total_completed_bookings}`,
        `Total Revenue (LKR),${summary.total_revenue}`,
        `Avg Cost (LKR),${summary.avg_cost}`,
        `Min Cost (LKR),${summary.min_cost}`,
        `Max Cost (LKR),${summary.max_cost}`,
        `Unique Harvesters,${summary.unique_harvesters}`,
        `Unique Farmers,${summary.unique_farmers}`,
        '',
        '── Revenue by Rate Type ──',
        ...byRate.map(r => `${r.rate_type},${r.booking_count},${r.total_revenue},${r.revenue_pct}%`),
        '',
        `Date Range,${filters.start_date} to ${filters.end_date}`,
        `Grouped by,${period}`,
    ];

    const csv  = [headers.join(','), ...lines, ...summaryLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `revenue-summary_${filters.start_date}_${filters.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

interface KpiCardProps {
    label:     string;
    value:     string;
    sub?:      string;
    icon:      React.ReactNode;
    iconBg:    string;
    iconColor: string;
    accent?:   string;
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value, sub, icon, iconBg, iconColor, accent }) => (
    <div className={`bg-white rounded-2xl border shadow-sm p-5 flex items-start gap-4 ${accent ? `border-l-4 border-l-[${accent}] border-gray-100` : 'border-gray-100'}`}>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg} ${iconColor}`}>
            {icon}
        </div>
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">{label}</p>
            <p className="text-xl font-extrabold text-gray-900 leading-tight truncate">{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
    </div>
);

// Rate type split bar card
const RateTypeSplitCard: React.FC<{ byRate: RevenueByRateType[] }> = ({ byRate }) => {
    const areaEntry = byRate.find(r => r.rate_type === 'PER_AREA');
    const hourEntry = byRate.find(r => r.rate_type === 'PER_HOUR');
    const areaPct   = parseFloat(areaEntry?.revenue_pct ?? '0');
    const hourPct   = parseFloat(hourEntry?.revenue_pct ?? '0');

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1.5">
                <Layers size={11} />
                Revenue by rate type
            </p>

            {/* Split bar */}
            <div className="flex rounded-full overflow-hidden h-3 mb-3 gap-0.5">
                {areaPct > 0 && (
                    <div
                        className="h-full rounded-l-full transition-all duration-700"
                        style={{ width: `${areaPct}%`, background: RATE_COLORS.PER_AREA }}
                    />
                )}
                {hourPct > 0 && (
                    <div
                        className="h-full rounded-r-full transition-all duration-700"
                        style={{ width: `${hourPct}%`, background: RATE_COLORS.PER_HOUR }}
                    />
                )}
            </div>

            <div className="grid grid-cols-2 gap-3 mt-1">
                {[
                    { entry: areaEntry, label: 'Per Area', color: RATE_COLORS.PER_AREA, pct: areaPct },
                    { entry: hourEntry, label: 'Per Hour', color: RATE_COLORS.PER_HOUR, pct: hourPct },
                ].map(({ entry, label, color, pct }) => (
                    <div key={label}>
                        <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{label}</span>
                        </div>
                        <p className="text-sm font-extrabold text-gray-800">
                            {entry ? fmtCurrency(entry.total_revenue) : '—'}
                        </p>
                        <p className="text-[11px] text-gray-400">{pct.toFixed(1)}% of total</p>
                        <p className="text-[11px] text-gray-400">{entry?.booking_count ?? 0} bookings</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Rate type badge
const RateBadge: React.FC<{ rate: string }> = ({ rate }) => {
    const isArea = rate === 'PER_AREA';
    return (
        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
            isArea ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'
        }`}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: isArea ? RATE_COLORS.PER_AREA : RATE_COLORS.PER_HOUR }} />
            {isArea ? 'Per Area' : 'Per Hour'}
        </span>
    );
};

// Empty / loading
const EmptyState: React.FC<{ hasRun: boolean }> = ({ hasRun }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <FileBarChart size={24} className="text-gray-300" />
        </div>
        <p className="text-sm font-bold text-gray-400">
            {hasRun ? 'No data found for the selected filters.' : 'Set your filters and click Run Report.'}
        </p>
        <p className="text-xs text-gray-300 mt-1">
            {hasRun ? 'Try widening the date range or removing rate type filter.' : 'Results will appear here.'}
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

const RevenueSummaryReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<RevenueSummaryFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<RevenueSummaryResponse | null>(null);

    // ── Filter helpers ──────────────────────────────────────────────────────

    const handleChange = useCallback((key: keyof RevenueSummaryFilters, value: string) => {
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
            if (filters.rate_type)    params.rate_type    = filters.rate_type;
            if (filters.harvester_id) params.harvester_id = filters.harvester_id;

            const res = await api.get('/mis/revenue/summary', { params });
            setResponse(res.data as RevenueSummaryResponse);
            setHasRun(true);
        } catch  {
            toast.error( 'Failed to load revenue data.');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // ── Derived ─────────────────────────────────────────────────────────────

    const summary = response?.summary;
    const rows    = response?.data        ?? [];
    const byRate  = response?.by_rate_type ?? [];

    // Determine which rate types are present in the data for chart visibility
    const rateTypes = useMemo(() => {
        const types = new Set(rows.map(r => r.rate_type));
        return {
            showPerArea: types.has('PER_AREA'),
            showPerHour: types.has('PER_HOUR'),
        };
    }, [rows]);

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
                                    MIS Reports / Revenue
                                </p>
                                <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                                    <Receipt size={20} className="text-emerald-600" />
                                    Revenue Summary
                                </h1>
                            </div>
                        </div>

                        {response && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => exportCSV(rows, summary!, byRate, filters, response.period_used)}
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

            {/* ── Print-only header ── */}
            <div className="hidden print:block px-8 pt-8 pb-4">
                <h1 className="text-2xl font-bold text-gray-900">Revenue Summary Report</h1>
                <p className="text-sm text-gray-500 mt-1">
                    {filters.start_date} — {filters.end_date} &nbsp;|&nbsp;
                    Grouped by {filters.period} &nbsp;|&nbsp;
                    Generated: {new Date().toLocaleString('en-LK')}
                    {filters.rate_type && ` | Rate type: ${filters.rate_type}`}
                </p>
            </div>

            {/* ── Layout ── */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">

                    {/* Sidebar */}
                    <div className="w-full lg:w-72 flex-shrink-0 space-y-3">
                        <RevenueSummaryFiltersPanel
                            filters={filters}
                            loading={loading}
                            onChange={handleChange}
                            onApply={handleApply}
                            onReset={handleReset}
                        />

                        {/* Applied filter note */}
                        {hasRun && response && (
                            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-800 print:hidden">
                                <p className="flex items-center gap-1 font-bold mb-1">
                                    <Info size={11} /> Applied filters
                                </p>
                                <p className="text-emerald-700">{filters.start_date} → {filters.end_date}</p>
                                <p className="text-emerald-700">Grouped by {response.period_used}</p>
                                {filters.rate_type   && <p className="text-emerald-700">Rate type: {filters.rate_type}</p>}
                                {filters.harvester_id && <p className="text-emerald-700 truncate">Harvester: {filters.harvester_id}</p>}
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {/* KPI cards */}
                        {summary ? (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <KpiCard
                                    label="Total revenue"
                                    value={fmtCurrency(summary.total_revenue)}
                                    sub={`${fmt(summary.total_completed_bookings)} completed bookings`}
                                    icon={<Receipt size={18} />}
                                    iconBg="bg-emerald-50"
                                    iconColor="text-emerald-600"
                                />
                                <KpiCard
                                    label="Avg cost / booking"
                                    value={fmtCurrency(summary.avg_cost)}
                                    sub={`Min ${fmtCurrency(summary.min_cost)}`}
                                    icon={<Zap size={18} />}
                                    iconBg="bg-sky-50"
                                    iconColor="text-sky-600"
                                />
                                <KpiCard
                                    label="Unique harvesters"
                                    value={fmt(summary.unique_harvesters)}
                                    sub="with completed bookings"
                                    icon={<Tractor size={18} />}
                                    iconBg="bg-amber-50"
                                    iconColor="text-amber-600"
                                />
                                <KpiCard
                                    label="Unique farmers"
                                    value={fmt(summary.unique_farmers)}
                                    sub="with completed bookings"
                                    icon={<Users size={18} />}
                                    iconBg="bg-purple-50"
                                    iconColor="text-purple-600"
                                />
                            </div>
                        ) : (
                            !loading && !hasRun && <SkeletonCards />
                        )}

                        {/* Rate type split — only when both types exist or no filter applied */}
                        {byRate.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <RateTypeSplitCard byRate={byRate} />

                                {/* Min/max cost card */}
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1.5">
                                        <BarChart3 size={11} />
                                        Cost range
                                    </p>
                                    <div className="grid grid-cols-2 gap-4">
                                        {[
                                            { label: 'Lowest booking', value: summary?.min_cost, color: 'text-emerald-600' },
                                            { label: 'Highest booking', value: summary?.max_cost, color: 'text-red-500' },
                                        ].map(({ label, value, color }) => (
                                            <div key={label}>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide mb-1">{label}</p>
                                                <p className={`text-lg font-extrabold ${color}`}>{fmtCurrency(value)}</p>
                                            </div>
                                        ))}
                                    </div>
                                    {summary && (
                                        <div className="mt-4 pt-4 border-t border-gray-50">
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide mb-1">Avg cost / booking</p>
                                            <p className="text-xl font-extrabold text-gray-800">{fmtCurrency(summary.avg_cost)}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Chart */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                    <TrendingUp size={14} className="text-emerald-600" />
                                    Revenue by period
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
                                            <span className="w-8 h-8 border-2 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
                                            <span className="text-sm">Loading chart data…</span>
                                        </div>
                                    </div>
                                ) : rows.length > 0 ? (
                                    <RevenueSummaryChart
                                        data={rows}
                                        period={response!.period_used}
                                        showPerArea={rateTypes.showPerArea}
                                        showPerHour={rateTypes.showPerHour}
                                    />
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
                                        <BarChart3 size={14} className="text-emerald-600" />
                                        Raw data
                                    </h2>
                                    <span className="text-[10px] text-gray-400 font-medium">{rows.length} rows</span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Period', 'Rate type', 'Bookings', 'Total revenue', 'Avg cost', 'Min cost', 'Max cost'].map((h, i) => (
                                                    <th
                                                        key={h}
                                                        className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i === 0 ? 'text-left px-6' : i <= 1 ? 'text-left px-4' : 'text-right px-4'} ${i === 6 ? 'pr-6' : ''}`}
                                                    >
                                                        {h}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map((row, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                                                    <td className="px-6 py-3 text-gray-700 font-medium whitespace-nowrap">
                                                        {periodLabel(row.period, response!.period_used)}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <RateBadge rate={row.rate_type} />
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-bold text-gray-800">
                                                        {fmt(row.booking_count)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-bold text-gray-800">
                                                        {fmtCurrency(row.total_revenue)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-gray-600">
                                                        {fmtCurrency(row.avg_cost)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-gray-500">
                                                        {fmtCurrency(row.min_cost)}
                                                    </td>
                                                    <td className="px-6 py-3 text-right text-gray-500">
                                                        {fmtCurrency(row.max_cost)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>

                                        {/* Totals footer */}
                                        {summary && (
                                            <tfoot>
                                                <tr className="border-t-2 border-gray-100 bg-emerald-50/40">
                                                    <td className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-gray-500" colSpan={2}>
                                                        Total
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-extrabold text-emerald-700 text-base">
                                                        {fmt(summary.total_completed_bookings)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-extrabold text-emerald-700 text-base">
                                                        {fmtCurrency(summary.total_revenue)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-extrabold text-emerald-700 text-base">
                                                        {fmtCurrency(summary.avg_cost)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-gray-400 text-sm">
                                                        {fmtCurrency(summary.min_cost)}
                                                    </td>
                                                    <td className="px-6 py-3 text-right text-gray-400 text-sm">
                                                        {fmtCurrency(summary.max_cost)}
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

export default RevenueSummaryReport;