'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft, Trophy, Download, Printer, SlidersHorizontal,
    RotateCcw, Search, Info, FileBarChart, BarChart3, Receipt, Users,
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Cell,
} from 'recharts';
import api from '@/services/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type RateType = 'PER_AREA' | 'PER_HOUR' | '';

interface HarvesterRevenueRow {
    harvester_id:            string;
    model_name:              string;
    capacity:                string;
    rate_type:               string;
    price_per_unit:          string;
    currency:                string;
    owner_name:              string;
    owner_city:              string;
    completed_bookings:      string;
    total_revenue:           string;
    avg_revenue_per_booking: string;
}

interface PlatformTotals {
    total_active_harvesters: string;
    platform_total_revenue:  string;
    platform_avg_cost:       string;
}

interface HarvesterRevenueResponse {
    report:          string;
    filters:         HarvesterRevenueFilters;
    platform_totals: PlatformTotals;
    data:            HarvesterRevenueRow[];
}

interface HarvesterRevenueFilters {
    start_date: string;
    end_date:   string;
    top_n:      number;
    rate_type:  RateType;
}

interface ChartDataPoint {
    name:    string;
    revenue: number;
    color:   string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const today  = new Date().toISOString().split('T')[0];
const sixAgo = new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0];

const DEFAULT_FILTERS: HarvesterRevenueFilters = {
    start_date: sixAgo,
    end_date:   today,
    top_n:      10,
    rate_type:  '',
};

const BAR_COLOURS = [
    '#16a34a', '#22c55e', '#4ade80', '#86efac',
    '#bbf7d0', '#d1fae5', '#ecfdf5', '#f0fdf4', '#f7fee7', '#fefce8',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

const fmtCurrency = (n: string | number | undefined): string => `LKR ${fmt(n, 2)}`;

const fmtCompact = (v: number): string => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000)     return `${(v / 1_000).toFixed(0)}K`;
    return String(v);
};

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (rows: HarvesterRevenueRow[], pt: PlatformTotals, filters: HarvesterRevenueFilters): void => {
    const headers = ['Rank', 'Model', 'Owner', 'City', 'Rate Type', 'Price/Unit (LKR)', 'Completed Bookings', 'Total Revenue (LKR)', 'Avg Revenue/Booking (LKR)'];
    const lines   = rows.map((r, i) => [
        i + 1, r.model_name, r.owner_name, r.owner_city,
        r.rate_type, r.price_per_unit,
        r.completed_bookings, r.total_revenue, r.avg_revenue_per_booking,
    ].join(','));
    const summaryLines = [
        '',
        `Platform Total Revenue,${pt.platform_total_revenue}`,
        `Active Harvesters,${pt.total_active_harvesters}`,
        `Date Range,${filters.start_date} to ${filters.end_date}`,
    ];
    const csv  = [headers.join(','), ...lines, ...summaryLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `revenue-by-harvester_${filters.start_date}_${filters.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

interface RevenueTooltipPayload { value: number; }
interface RevenueTooltipProps { active?: boolean; payload?: RevenueTooltipPayload[]; label?: string; }

const RevenueTooltip: React.FC<RevenueTooltipProps> = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
            <p className="font-bold text-gray-700 mb-1">{label}</p>
            <div className="flex justify-between gap-6">
                <span className="text-gray-500">Revenue</span>
                <span className="font-bold text-gray-800">{fmtCurrency(payload[0].value)}</span>
            </div>
        </div>
    );
};

const trophyStyle = (i: number): string =>
    i === 0 ? 'bg-yellow-50 text-yellow-500'
    : i === 1 ? 'bg-gray-100 text-gray-400'
    : i === 2 ? 'bg-orange-50 text-orange-400'
    : 'bg-gray-50 text-gray-300';

const EmptyState: React.FC<{ hasRun: boolean }> = ({ hasRun }) => (
    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <FileBarChart size={24} className="text-gray-300" />
        </div>
        <p className="text-sm font-bold text-gray-400">
            {hasRun ? 'No data found.' : 'Set filters and run report.'}
        </p>
    </div>
);

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-500 ' +
    'transition placeholder-gray-300';

const FieldLabel: React.FC<{ label: string; htmlFor: string; children: React.ReactNode }> = ({
    label, htmlFor, children,
}) => (
    <div className="flex flex-col gap-1.5">
        <label htmlFor={htmlFor} className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{label}</label>
        {children}
    </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const RevenueByHarvesterReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<HarvesterRevenueFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<HarvesterRevenueResponse | null>(null);

    const handleChange = useCallback(<K extends keyof HarvesterRevenueFilters>(key: K, value: HarvesterRevenueFilters[K]) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleReset = useCallback(() => {
        setFilters(DEFAULT_FILTERS);
        setResponse(null);
        setHasRun(false);
    }, []);

    const handleApply = useCallback(async () => {
        if (!filters.start_date || !filters.end_date) {
            toast.error('Start and end date are required.');
            return;
        }
        setLoading(true);
        try {
            const params: Record<string, string | number> = {
                start_date: filters.start_date,
                end_date:   filters.end_date,
                top_n:      filters.top_n,
            };
            if (filters.rate_type) params.rate_type = filters.rate_type;

            const res = await api.get('/mis/revenue/by-harvester', { params });
            setResponse(res.data as HarvesterRevenueResponse);
            setHasRun(true);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to load data.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    const rows = response?.data ?? [];
    const pt   = response?.platform_totals;
    const canRun = !loading && !!filters.start_date && !!filters.end_date;

    const chartData = useMemo((): ChartDataPoint[] =>
        rows.map((r, i) => ({
            name:    r.model_name.length > 12 ? `${r.model_name.slice(0, 12)}…` : r.model_name,
            revenue: parseFloat(r.total_revenue) || 0,
            color:   BAR_COLOURS[Math.min(i, BAR_COLOURS.length - 1)],
        })),
    [rows]);

    const platformTotal = parseFloat(pt?.platform_total_revenue ?? '0') || 1;

    return (
        <div className="min-h-screen bg-gray-50/60">

            {/* ── Page header ── */}
            <div className="bg-white border-b border-gray-100 print:hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-5">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-4">
                            <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full transition">
                                <ArrowLeft size={20} className="text-gray-600" />
                            </button>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">MIS Reports / Revenue</p>
                                <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                                    <Trophy size={20} className="text-teal-600" />Revenue by Harvester
                                </h1>
                            </div>
                        </div>
                        {response && (
                            <div className="flex gap-2">
                                <button onClick={() => exportCSV(rows, pt!, filters)} className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm">
                                    <Download size={15} />Export CSV
                                </button>
                                <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm">
                                    <Printer size={15} />Print
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">

                    {/* Sidebar */}
                    <div className="w-full lg:w-72 flex-shrink-0 space-y-3">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden print:hidden">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 bg-gray-50/60">
                                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                    <SlidersHorizontal size={14} className="text-teal-600" />Filters
                                </h2>
                                <button onClick={handleReset} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition">
                                    <RotateCcw size={11} />Reset
                                </button>
                            </div>
                            <div className="p-5 space-y-4" onKeyDown={e => e.key === 'Enter' && canRun && handleApply()}>
                                <FieldLabel label="Start date" htmlFor="rbh_start">
                                    <input id="rbh_start" type="date" value={filters.start_date} max={filters.end_date}
                                        onChange={e => handleChange('start_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="End date" htmlFor="rbh_end">
                                    <input id="rbh_end" type="date" value={filters.end_date} min={filters.start_date}
                                        onChange={e => handleChange('end_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="Top N harvesters" htmlFor="rbh_topn">
                                    <select id="rbh_topn" value={filters.top_n}
                                        onChange={e => handleChange('top_n', parseInt(e.target.value, 10))} className={inputCls}>
                                        {[5, 10, 20, 50].map(n => <option key={n} value={n}>Top {n}</option>)}
                                    </select>
                                </FieldLabel>
                                <FieldLabel label="Rate type" htmlFor="rbh_rate">
                                    <select id="rbh_rate" value={filters.rate_type}
                                        onChange={e => handleChange('rate_type', e.target.value as RateType)} className={inputCls}>
                                        <option value="">All rate types</option>
                                        <option value="PER_AREA">Per Area</option>
                                        <option value="PER_HOUR">Per Hour</option>
                                    </select>
                                </FieldLabel>
                                <button onClick={handleApply} disabled={!canRun}
                                    className={`w-full flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl transition-all duration-200 ${canRun ? 'bg-teal-600 text-white hover:bg-teal-700 shadow-sm' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
                                    {loading
                                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading…</>
                                        : <><Search size={15} />Run Report</>}
                                </button>
                            </div>
                        </div>
                        {hasRun && pt && (
                            <div className="bg-teal-50 border border-teal-100 rounded-xl p-3 text-xs print:hidden">
                                <p className="flex items-center gap-1 font-bold text-teal-800 mb-1"><Info size={11} />Platform totals</p>
                                <p className="text-teal-700">Total: {fmtCurrency(pt.platform_total_revenue)}</p>
                                <p className="text-teal-700">{fmt(pt.total_active_harvesters)} active harvesters</p>
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {pt && rows.length > 0 && (
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600"><Receipt size={18} /></div>
                                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Platform revenue</p><p className="text-lg font-extrabold text-gray-900">{fmtCurrency(pt.platform_total_revenue)}</p></div>
                                </div>
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center text-yellow-600"><Trophy size={18} /></div>
                                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Top earner</p><p className="text-base font-extrabold text-gray-900 truncate">{rows[0]?.model_name ?? '—'}</p><p className="text-xs text-gray-400">{fmtCurrency(rows[0]?.total_revenue)}</p></div>
                                </div>
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600"><Users size={18} /></div>
                                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Showing</p><p className="text-lg font-extrabold text-gray-900">{rows.length} harvesters</p><p className="text-xs text-gray-400">of {fmt(pt.total_active_harvesters)} active</p></div>
                                </div>
                            </div>
                        )}

                        {/* Chart */}
                        {chartData.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-teal-600" />Revenue comparison
                                    </h2>
                                </div>
                                <div className="p-6 h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 24 }} barCategoryGap="28%">
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#9ca3af' }} tickLine={false} axisLine={false} angle={-30} textAnchor="end" interval={0} />
                                            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} tickFormatter={fmtCompact} />
                                            <Tooltip content={<RevenueTooltip />} cursor={{ fill: '#f9fafb' }} />
                                            <Bar dataKey="revenue" radius={[4, 4, 0, 0]} maxBarSize={44}>
                                                {chartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        {/* Rankings table */}
                        {rows.length > 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <Trophy size={14} className="text-teal-600" />Rankings
                                    </h2>
                                    <span className="text-[10px] text-gray-400">{rows.length} harvesters</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Rank', 'Harvester', 'Owner', 'Rate type', 'Bookings', 'Avg / booking', 'Total revenue'].map((h, i) => (
                                                    <th key={h} className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i <= 3 ? 'text-left' : 'text-right'} ${i === 0 ? 'px-6 w-14' : i === 6 ? 'pr-6 pl-4' : 'px-4'}`}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map((r, i) => {
                                                const share = (parseFloat(r.total_revenue) / platformTotal) * 100;
                                                return (
                                                    <tr key={r.harvester_id} className={`hover:bg-gray-50/60 transition-colors ${i < 3 ? 'bg-gradient-to-r from-yellow-50/20 to-transparent' : ''}`}>
                                                        <td className="px-6 py-3 text-center">
                                                            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mx-auto ${trophyStyle(i)}`}>
                                                                {i < 3 ? <Trophy size={12} /> : i + 1}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="text-sm font-bold text-gray-800 whitespace-nowrap">{r.model_name}</p>
                                                            <p className="text-[10px] text-gray-400">Cap: {r.capacity}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="text-xs font-bold text-gray-700">{r.owner_name}</p>
                                                            <p className="text-[10px] text-gray-400">{r.owner_city}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.rate_type === 'PER_AREA' ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'}`}>
                                                                {r.rate_type === 'PER_AREA' ? 'Per Area' : 'Per Hour'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-gray-800">{fmt(r.completed_bookings)}</td>
                                                        <td className="px-4 py-3 text-right text-gray-600">{fmtCurrency(r.avg_revenue_per_booking)}</td>
                                                        <td className="px-6 py-3 text-right">
                                                            <p className="font-extrabold text-teal-700">{fmtCurrency(r.total_revenue)}</p>
                                                            <div className="flex items-center justify-end gap-1 mt-0.5">
                                                                <div className="w-12 h-1 rounded-full bg-gray-100 overflow-hidden">
                                                                    <div className="h-full rounded-full bg-teal-500" style={{ width: `${Math.min(share, 100)}%` }} />
                                                                </div>
                                                                <span className="text-[9px] text-gray-400">{share.toFixed(1)}%</span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <EmptyState hasRun={hasRun} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RevenueByHarvesterReport;