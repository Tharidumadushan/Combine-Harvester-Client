'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft, Users, Download, Printer, SlidersHorizontal,
    RotateCcw, Search, Info, FileBarChart, BarChart3,
    Trophy, MapPin, Receipt,
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Cell,
} from 'recharts';
import api from '@/services/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type BookingStatus = 'REQUESTED' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED_BY_FARMER' | 'CANCELLED_BY_OWNER' | 'IN_PROGRESS' | 'COMPLETED' | '';

interface TopFarmerRow {
    farmer_id:      string;
    farmer_name:    string;
    city:           string;
    state_province: string;
    email:          string;
    phone_number:   string;
    total_bookings: string;
    completed:      string;
    cancelled:      string;
    total_spend:    string;
    avg_spend:      string;
}

interface PlatformSummary {
    total_active_farmers:  string;
    platform_total_spend:  string;
    platform_avg_spend:    string;
}

interface TopFarmersResponse {
    report:           string;
    filters:          TopFarmersFilters;
    platform_summary: PlatformSummary;
    data:             TopFarmerRow[];
}

interface TopFarmersFilters {
    start_date:     string;
    end_date:       string;
    top_n:          number;
    booking_status: BookingStatus;
}

interface ChartDataPoint {
    name:     string;
    bookings: number;
    color:    string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const today  = new Date().toISOString().split('T')[0];
const sixAgo = new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0];

const DEFAULT_FILTERS: TopFarmersFilters = {
    start_date:     sixAgo,
    end_date:       today,
    top_n:          10,
    booking_status: '',
};

const STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
    { value: '',                   label: 'All statuses'         },
    { value: 'REQUESTED',          label: 'Requested'            },
    { value: 'CONFIRMED',          label: 'Confirmed'            },
    { value: 'IN_PROGRESS',        label: 'In Progress'          },
    { value: 'COMPLETED',          label: 'Completed'            },
    { value: 'REJECTED',           label: 'Rejected'             },
    { value: 'CANCELLED_BY_FARMER', label: 'Cancelled by Farmer' },
    { value: 'CANCELLED_BY_OWNER', label: 'Cancelled by Owner'   },
];

const ORANGE_GRADIENT = [
    '#ea580c', '#f97316', '#fb923c', '#fdba74',
    '#fed7aa', '#ffedd5', '#fff7ed',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

const fmtCurrency = (n: string | number | undefined): string => `LKR ${fmt(n, 2)}`;

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (rows: TopFarmerRow[], ps: PlatformSummary, filters: TopFarmersFilters): void => {
    const headers = ['Rank', 'Name', 'City', 'Email', 'Phone', 'Total Bookings', 'Completed', 'Cancelled', 'Total Spend (LKR)', 'Avg Spend (LKR)'];
    const lines   = rows.map((r, i) => [
        i + 1, r.farmer_name, r.city, r.email, r.phone_number,
        r.total_bookings, r.completed, r.cancelled,
        r.total_spend, r.avg_spend,
    ].join(','));
    const summaryLines = [
        '',
        `Platform Total Spend,${ps.platform_total_spend}`,
        `Total Active Farmers,${ps.total_active_farmers}`,
        `Date Range,${filters.start_date} to ${filters.end_date}`,
    ];
    const csv  = [headers.join(','), ...lines, ...summaryLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `top-farmers_${filters.start_date}_${filters.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FarmerTooltipPayload { value: number; }
interface FarmerTooltipProps { active?: boolean; payload?: FarmerTooltipPayload[]; label?: string; }

const FarmerTooltip: React.FC<FarmerTooltipProps> = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
            <p className="font-bold text-gray-700 mb-1">{label}</p>
            <div className="flex justify-between gap-6">
                <span className="text-gray-500">Bookings</span>
                <span className="font-bold text-gray-800">{payload[0].value}</span>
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
    'focus:outline-none focus:ring-2 focus:ring-orange-300/30 focus:border-orange-400 ' +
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

const TopFarmersReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<TopFarmersFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<TopFarmersResponse | null>(null);

    const handleChange = useCallback(<K extends keyof TopFarmersFilters>(key: K, value: TopFarmersFilters[K]) => {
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
            if (filters.booking_status) params.booking_status = filters.booking_status;

            const res = await api.get('/mis/users/top-farmers', { params });
            setResponse(res.data as TopFarmersResponse);
            setHasRun(true);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to load data.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    const rows = response?.data ?? [];
    const ps   = response?.platform_summary;
    const canRun = !loading && !!filters.start_date && !!filters.end_date;
    const platformTotal = parseFloat(ps?.platform_total_spend ?? '0') || 1;

    const chartData = useMemo((): ChartDataPoint[] =>
        rows.map((r, i) => ({
            name:     r.farmer_name.split(' ')[0],
            bookings: parseInt(r.total_bookings, 10) || 0,
            color:    ORANGE_GRADIENT[Math.min(i, ORANGE_GRADIENT.length - 1)],
        })),
    [rows]);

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
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">MIS Reports / Users</p>
                                <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                                    <Users size={20} className="text-orange-500" />Top Farmers by Activity
                                </h1>
                            </div>
                        </div>
                        {response && (
                            <div className="flex gap-2">
                                <button onClick={() => exportCSV(rows, ps!, filters)} className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm">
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
                                    <SlidersHorizontal size={14} className="text-orange-500" />Filters
                                </h2>
                                <button onClick={handleReset} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition">
                                    <RotateCcw size={11} />Reset
                                </button>
                            </div>
                            <div className="p-5 space-y-4" onKeyDown={e => e.key === 'Enter' && canRun && handleApply()}>
                                <FieldLabel label="Start date" htmlFor="tf_start">
                                    <input id="tf_start" type="date" value={filters.start_date} max={filters.end_date}
                                        onChange={e => handleChange('start_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="End date" htmlFor="tf_end">
                                    <input id="tf_end" type="date" value={filters.end_date} min={filters.start_date}
                                        onChange={e => handleChange('end_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="Top N farmers" htmlFor="tf_topn">
                                    <select id="tf_topn" value={filters.top_n}
                                        onChange={e => handleChange('top_n', parseInt(e.target.value, 10))} className={inputCls}>
                                        {[5, 10, 20, 50].map(n => <option key={n} value={n}>Top {n}</option>)}
                                    </select>
                                </FieldLabel>
                                <FieldLabel label="Filter by status" htmlFor="tf_status">
                                    <select id="tf_status" value={filters.booking_status}
                                        onChange={e => handleChange('booking_status', e.target.value as BookingStatus)} className={inputCls}>
                                        {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                    </select>
                                </FieldLabel>
                                <button onClick={handleApply} disabled={!canRun}
                                    className={`w-full flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl transition-all duration-200 ${canRun ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-sm' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
                                    {loading
                                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading…</>
                                        : <><Search size={15} />Run Report</>}
                                </button>
                            </div>
                        </div>
                        {hasRun && ps && (
                            <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-xs print:hidden">
                                <p className="flex items-center gap-1 font-bold text-orange-800 mb-1"><Info size={11} />Platform context</p>
                                <p className="text-orange-700">{fmt(ps.total_active_farmers)} active farmers</p>
                                <p className="text-orange-700">Avg spend: {fmtCurrency(ps.platform_avg_spend)}</p>
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {ps && rows.length > 0 && (
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500"><Trophy size={18} /></div>
                                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Top farmer</p><p className="text-base font-extrabold text-gray-900 truncate">{rows[0]?.farmer_name}</p><p className="text-xs text-gray-400">{fmt(rows[0]?.total_bookings)} bookings</p></div>
                                </div>
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600"><Receipt size={18} /></div>
                                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Top spend</p><p className="text-base font-extrabold text-gray-900">{fmtCurrency(rows[0]?.total_spend)}</p><p className="text-xs text-gray-400">highest farmer</p></div>
                                </div>
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600"><Users size={18} /></div>
                                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Active farmers</p><p className="text-base font-extrabold text-gray-900">{fmt(ps.total_active_farmers)}</p><p className="text-xs text-gray-400">platform-wide</p></div>
                                </div>
                            </div>
                        )}

                        {/* Chart */}
                        {chartData.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-orange-500" />Bookings comparison
                                    </h2>
                                </div>
                                <div className="p-6 h-56">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 20 }} barCategoryGap="28%">
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} angle={-25} textAnchor="end" interval={0} />
                                            <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                            <Tooltip content={<FarmerTooltip />} cursor={{ fill: '#fff7ed' }} />
                                            <Bar dataKey="bookings" radius={[4, 4, 0, 0]} maxBarSize={40}>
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
                                        <Trophy size={14} className="text-orange-500" />Farmer rankings
                                    </h2>
                                    <span className="text-[10px] text-gray-400">{rows.length} farmers</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Rank', 'Farmer', 'Location', 'Bookings', 'Completed', 'Cancelled', 'Avg spend', 'Total spend'].map((h, i) => (
                                                    <th key={h} className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i <= 2 ? 'text-left' : 'text-right'} ${i === 0 ? 'px-6 w-14' : i === 7 ? 'pr-6 pl-4' : 'px-4'}`}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map((r, i) => {
                                                const share = (parseFloat(r.total_spend ?? '0') / platformTotal) * 100;
                                                return (
                                                    <tr key={r.farmer_id} className={`hover:bg-gray-50/60 transition-colors ${i < 3 ? 'bg-gradient-to-r from-orange-50/20 to-transparent' : ''}`}>
                                                        <td className="px-6 py-3 text-center">
                                                            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mx-auto ${trophyStyle(i)}`}>
                                                                {i < 3 ? <Trophy size={12} /> : i + 1}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="text-sm font-bold text-gray-800 whitespace-nowrap">{r.farmer_name}</p>
                                                            <p className="text-[10px] text-gray-400">{r.email}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="text-xs text-gray-700 flex items-center gap-1">
                                                                <MapPin size={10} className="text-gray-400" />{r.city || '—'}
                                                            </p>
                                                            <p className="text-[10px] text-gray-400">{r.state_province || ''}</p>
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-gray-800">{fmt(r.total_bookings)}</td>
                                                        <td className="px-4 py-3 text-right text-green-600 font-medium">{fmt(r.completed)}</td>
                                                        <td className="px-4 py-3 text-right text-red-400">{fmt(r.cancelled)}</td>
                                                        <td className="px-4 py-3 text-right text-gray-500">{fmtCurrency(r.avg_spend)}</td>
                                                        <td className="px-6 py-3 text-right">
                                                            <p className="font-extrabold text-orange-700">{fmtCurrency(r.total_spend)}</p>
                                                            <div className="flex items-center justify-end gap-1 mt-0.5">
                                                                <div className="w-12 h-1 rounded-full bg-gray-100 overflow-hidden">
                                                                    <div className="h-full rounded-full bg-orange-400" style={{ width: `${Math.min(share, 100)}%` }} />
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

export default TopFarmersReport;