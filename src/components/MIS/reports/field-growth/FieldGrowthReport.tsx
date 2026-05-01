'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft, Sprout, Download, Printer, SlidersHorizontal,
    RotateCcw, Search, Info, FileBarChart, BarChart3,
    TrendingUp, MapPin, Ruler, Users,
} from 'lucide-react';
import {
    ResponsiveContainer, ComposedChart, Bar, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import api from '@/services/api';
import {
    FieldGrowthFilters,
    FieldGrowthResponse,
    FieldGrowthSummary,
    FieldGrowthRow,
    TopCity,
    FieldChartPoint,
    ReportPeriod,
} from './fieldGrowth.types';

// ─── Constants ────────────────────────────────────────────────────────────────

const today  = new Date().toISOString().split('T')[0];
const sixAgo = new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0];

const DEFAULT_FILTERS: FieldGrowthFilters = {
    start_date: sixAgo,
    end_date:   today,
    period:     'month',
    farmer_id:  '',
    city:       '',
};

const PERIOD_OPTIONS: { value: ReportPeriod; label: string }[] = [
    { value: 'day',     label: 'Daily'     },
    { value: 'week',    label: 'Weekly'    },
    { value: 'month',   label: 'Monthly'   },
    { value: 'quarter', label: 'Quarterly' },
    { value: 'year',    label: 'Yearly'    },
];

// ─── Formatters ───────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num)
        ? '—'
        : num.toLocaleString('en-LK', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

const fmtAcres = (n: string | number | undefined): string => `${fmt(n, 2)} ac`;

const fmtPeriod = (iso: string, period: ReportPeriod): string => {
    const d = new Date(iso);
    switch (period) {
        case 'day':     return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        case 'week':    return `W/e ${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`;
        case 'month':   return d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
        case 'quarter': return `Q${Math.floor(d.getMonth() / 3) + 1} '${String(d.getFullYear()).slice(2)}`;
        case 'year':    return String(d.getFullYear());
        default:        return iso;
    }
};

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (
    data:      FieldGrowthRow[],
    summary:   FieldGrowthSummary,
    topCities: TopCity[],
    filters:   FieldGrowthFilters,
    period:    ReportPeriod,
): void => {
    const headers = ['Period', 'City', 'New Fields', 'Total Acres', 'Avg Size (ac)', 'Unique Farmers'];
    const lines   = data.map(r =>
        [fmtPeriod(r.period, period), r.city, r.new_fields,
         r.total_acres, r.avg_field_size_acres, r.unique_farmers].join(',')
    );
    const summaryLines = [
        '',
        '── Summary ──',
        `Total Fields,${summary.total_fields_registered}`,
        `Total Acres,${summary.total_acres_registered}`,
        `Avg Field Size,${summary.avg_field_size_acres}`,
        `Unique Farmers,${summary.unique_farmers}`,
        `Unique Cities,${summary.unique_cities}`,
        '',
        '── Top Cities ──',
        'City,Fields,Acres,Farmers',
        ...topCities.map(c => `${c.city},${c.field_count},${c.total_acres},${c.unique_farmers}`),
        '',
        `Date Range,${filters.start_date} to ${filters.end_date}`,
        `Grouped by,${period}`,
    ];
    const csv  = [headers.join(','), ...lines, ...summaryLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `field-growth_${filters.start_date}_${filters.end_date}.csv`;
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
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value, sub, icon, iconBg, iconColor }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4">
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

interface FieldTooltipPayloadItem {
    name:   string;
    value:  number;
    color?: string;
}

interface FieldTooltipProps {
    active?:  boolean;
    payload?: FieldTooltipPayloadItem[];
    label?:   string;
}

const FieldTooltip: React.FC<FieldTooltipProps> = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs min-w-[160px]">
            <p className="font-bold text-gray-700 mb-2 pb-2 border-b border-gray-100">{label}</p>
            {payload.map((p) => (
                <div key={p.name} className="flex items-center justify-between gap-4 py-0.5">
                    <span className="text-gray-500">{p.name === 'new_fields' ? 'New Fields' : 'Total Acres'}</span>
                    <span className="font-bold text-gray-800">
                        {p.name === 'total_acres' ? `${Number(p.value).toFixed(2)} ac` : p.value}
                    </span>
                </div>
            ))}
        </div>
    );
};

const EmptyState: React.FC<{ hasRun: boolean }> = ({ hasRun }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <FileBarChart size={24} className="text-gray-300" />
        </div>
        <p className="text-sm font-bold text-gray-400">
            {hasRun ? 'No data for selected filters.' : 'Set filters and click Run Report.'}
        </p>
        <p className="text-xs text-gray-300 mt-1">
            {hasRun ? 'Try widening the date range.' : 'Results will appear here.'}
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

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-lime-400/30 focus:border-lime-500 ' +
    'transition placeholder-gray-300';

const Field: React.FC<{ label: string; htmlFor: string; children: React.ReactNode }> = ({
    label, htmlFor, children,
}) => (
    <div className="flex flex-col gap-1.5">
        <label htmlFor={htmlFor} className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
            {label}
        </label>
        {children}
    </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const FieldGrowthReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<FieldGrowthFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<FieldGrowthResponse | null>(null);

    const handleChange = useCallback((key: keyof FieldGrowthFilters, value: string) => {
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
            const params: Record<string, string> = {
                start_date: filters.start_date,
                end_date:   filters.end_date,
                period:     filters.period,
            };
            if (filters.farmer_id) params.farmer_id = filters.farmer_id;
            if (filters.city)      params.city      = filters.city;

            const res = await api.get('/mis/operations/field-growth', { params });
            setResponse(res.data as FieldGrowthResponse);
            setHasRun(true);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to load data.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    // Pivot period × city rows → one object per period for chart
    const chartData = useMemo((): FieldChartPoint[] => {
        if (!response) return [];
        const map = new Map<string, FieldChartPoint>();
        response.data.forEach(r => {
            if (!map.has(r.period)) {
                map.set(r.period, {
                    label:       fmtPeriod(r.period, response.period_used),
                    rawPeriod:   r.period,
                    new_fields:  0,
                    total_acres: 0,
                });
            }
            const entry = map.get(r.period)!;
            entry.new_fields  += parseInt(r.new_fields, 10) || 0;
            entry.total_acres += parseFloat(r.total_acres) || 0;
        });
        return Array.from(map.values()).sort(
            (a, b) => new Date(a.rawPeriod).getTime() - new Date(b.rawPeriod).getTime()
        );
    }, [response]);

    const summary    = response?.summary;
    const topCities  = response?.top_cities ?? [];
    const rows       = response?.data ?? [];
    const canRun     = !loading && !!filters.start_date && !!filters.end_date;
    const maxCityAcres = topCities.length > 0 ? parseFloat(topCities[0].total_acres) || 1 : 1;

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
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">
                                    MIS Reports / Operations
                                </p>
                                <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                                    <Sprout size={20} className="text-lime-600" />
                                    Field Registration Growth
                                </h1>
                            </div>
                        </div>
                        {response && (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => exportCSV(rows, summary!, topCities, filters, response.period_used)}
                                    className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm"
                                >
                                    <Download size={15} />Export CSV
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm"
                                >
                                    <Printer size={15} />Print
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Print header ── */}
            <div className="hidden print:block px-8 pt-8 pb-4">
                <h1 className="text-2xl font-bold text-gray-900">Field Registration Growth</h1>
                <p className="text-sm text-gray-500 mt-1">
                    {filters.start_date} — {filters.end_date} | Grouped by {filters.period} |
                    Generated: {new Date().toLocaleString('en-LK')}
                </p>
            </div>

            {/* ── Layout ── */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                <div className="flex flex-col lg:flex-row gap-6 items-start">

                    {/* Sidebar */}
                    <div className="w-full lg:w-72 flex-shrink-0 space-y-3">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden print:hidden">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 bg-gray-50/60">
                                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                    <SlidersHorizontal size={14} className="text-lime-600" />Filters
                                </h2>
                                <button onClick={handleReset} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition">
                                    <RotateCcw size={11} />Reset
                                </button>
                            </div>
                            <div className="p-5 space-y-4" onKeyDown={e => e.key === 'Enter' && canRun && handleApply()}>
                                <Field label="Start date" htmlFor="fg_start">
                                    <input id="fg_start" type="date" value={filters.start_date} max={filters.end_date}
                                        onChange={e => handleChange('start_date', e.target.value)} className={inputCls} />
                                </Field>
                                <Field label="End date" htmlFor="fg_end">
                                    <input id="fg_end" type="date" value={filters.end_date} min={filters.start_date}
                                        onChange={e => handleChange('end_date', e.target.value)} className={inputCls} />
                                </Field>
                                <Field label="Group by period" htmlFor="fg_period">
                                    <select id="fg_period" value={filters.period}
                                        onChange={e => handleChange('period', e.target.value)} className={inputCls}>
                                        {PERIOD_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                    </select>
                                </Field>
                                <Field label="City (optional)" htmlFor="fg_city">
                                    <input id="fg_city" type="text" placeholder="e.g. Polonnaruwa"
                                        value={filters.city} onChange={e => handleChange('city', e.target.value)} className={inputCls} />
                                </Field>
                                <Field label="Farmer ID (optional)" htmlFor="fg_farmer">
                                    <input id="fg_farmer" type="text" placeholder="Paste UUID…"
                                        value={filters.farmer_id} onChange={e => handleChange('farmer_id', e.target.value)} className={inputCls} />
                                </Field>
                                <button onClick={handleApply} disabled={!canRun}
                                    className={`w-full flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl transition-all duration-200 ${canRun ? 'bg-lime-600 text-white hover:bg-lime-700 shadow-sm hover:shadow' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
                                    {loading
                                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading…</>
                                        : <><Search size={15} />Run Report</>}
                                </button>
                            </div>
                        </div>
                        {hasRun && response && (
                            <div className="bg-lime-50 border border-lime-100 rounded-xl p-3 text-xs print:hidden">
                                <p className="flex items-center gap-1 font-bold text-lime-800 mb-1">
                                    <Info size={11} />Applied filters
                                </p>
                                <p className="text-lime-700">{filters.start_date} → {filters.end_date}</p>
                                <p className="text-lime-700">Grouped by {response.period_used}</p>
                                {filters.city && <p className="text-lime-700">City: {filters.city}</p>}
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {/* KPI cards */}
                        {summary ? (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <KpiCard label="Total fields" value={fmt(summary.total_fields_registered)}
                                    sub={`across ${fmt(summary.unique_cities)} cities`}
                                    icon={<Sprout size={18} />} iconBg="bg-lime-50" iconColor="text-lime-600" />
                                <KpiCard label="Total acreage" value={fmtAcres(summary.total_acres_registered)}
                                    sub={`Avg ${fmtAcres(summary.avg_field_size_acres)} / field`}
                                    icon={<Ruler size={18} />} iconBg="bg-green-50" iconColor="text-green-600" />
                                <KpiCard label="Unique farmers" value={fmt(summary.unique_farmers)}
                                    sub="registered fields"
                                    icon={<Users size={18} />} iconBg="bg-amber-50" iconColor="text-amber-600" />
                                <KpiCard label="Unique cities" value={fmt(summary.unique_cities)}
                                    sub={`${fmtAcres(summary.smallest_field_acres)} – ${fmtAcres(summary.largest_field_acres)}`}
                                    icon={<MapPin size={18} />} iconBg="bg-cyan-50" iconColor="text-cyan-600" />
                            </div>
                        ) : (
                            !loading && !hasRun && <SkeletonCards />
                        )}

                        {/* Chart */}
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                    <TrendingUp size={14} className="text-lime-600" />Fields &amp; acreage by period
                                </h2>
                                {response && (
                                    <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100 font-medium">
                                        {chartData.length} periods
                                    </span>
                                )}
                            </div>
                            <div className="p-6">
                                {loading ? (
                                    <div className="h-72 flex items-center justify-center">
                                        <span className="w-8 h-8 border-2 border-gray-200 border-t-lime-500 rounded-full animate-spin" />
                                    </div>
                                ) : chartData.length > 0 ? (
                                    <div className="h-72">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <ComposedChart data={chartData} margin={{ top: 4, right: 24, left: -8, bottom: 0 }} barCategoryGap="32%">
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                                <YAxis yAxisId="fields" allowDecimals={false} tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                                <YAxis yAxisId="acres" orientation="right" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${v}ac`} />
                                                <Tooltip content={<FieldTooltip />} cursor={{ fill: '#f9fafb' }} />
                                                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} formatter={(v: string) => v === 'new_fields' ? 'New Fields' : 'Total Acres (right axis)'} />
                                                <Bar yAxisId="fields" dataKey="new_fields" fill="#65a30d" radius={[4, 4, 0, 0]} maxBarSize={48} />
                                                <Line yAxisId="acres" type="monotone" dataKey="total_acres" stroke="#0891b2" strokeWidth={2} dot={{ r: 3, fill: '#0891b2', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                                            </ComposedChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <EmptyState hasRun={hasRun} />
                                )}
                            </div>
                        </div>

                        {/* Top cities table */}
                        {topCities.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <MapPin size={14} className="text-lime-600" />Top cities by acreage
                                    </h2>
                                    <span className="text-[10px] text-gray-400 font-medium">Top {topCities.length}</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                <th className="text-center text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3 w-12">Rank</th>
                                                <th className="text-left text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">City</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Fields</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-4 py-3">Total acreage</th>
                                                <th className="text-right text-[10px] font-bold uppercase tracking-widest text-gray-400 px-6 py-3">Farmers</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {topCities.map((c, i) => {
                                                const pct = (parseFloat(c.total_acres) / maxCityAcres) * 100;
                                                const rankBg = i === 0 ? 'bg-lime-100 text-lime-700'
                                                    : i === 1 ? 'bg-gray-100 text-gray-600'
                                                    : i === 2 ? 'bg-orange-50 text-orange-600'
                                                    : 'bg-gray-50 text-gray-400';
                                                return (
                                                    <tr key={c.city} className="hover:bg-gray-50/60 transition-colors">
                                                        <td className="px-4 py-3 text-center">
                                                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold mx-auto ${rankBg}`}>
                                                                {i + 1}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="text-sm font-bold text-gray-800">{c.city || '—'}</p>
                                                            <div className="w-24 h-1 rounded-full bg-gray-100 mt-1 overflow-hidden">
                                                                <div className="h-full rounded-full bg-lime-500" style={{ width: `${pct}%` }} />
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-gray-800">{fmt(c.field_count)}</td>
                                                        <td className="px-4 py-3 text-right font-bold text-lime-700">{fmtAcres(c.total_acres)}</td>
                                                        <td className="px-6 py-3 text-right text-gray-500">{fmt(c.unique_farmers)}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Raw data table */}
                        {rows.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-lime-600" />Raw data
                                    </h2>
                                    <span className="text-[10px] text-gray-400 font-medium">{rows.length} rows</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Period', 'City', 'New fields', 'Total acres', 'Avg size', 'Farmers'].map((h, i) => (
                                                    <th key={h} className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i <= 1 ? 'text-left' : 'text-right'} ${i === 0 ? 'px-6' : i === 5 ? 'pr-6 pl-4' : 'px-4'}`}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map((r, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                                                    <td className="px-6 py-3 text-gray-700 font-medium whitespace-nowrap">{fmtPeriod(r.period, response!.period_used)}</td>
                                                    <td className="px-4 py-3 text-gray-600">{r.city || '—'}</td>
                                                    <td className="px-4 py-3 text-right font-bold text-gray-800">{fmt(r.new_fields)}</td>
                                                    <td className="px-4 py-3 text-right font-bold text-lime-700">{fmtAcres(r.total_acres)}</td>
                                                    <td className="px-4 py-3 text-right text-gray-500">{fmtAcres(r.avg_field_size_acres)}</td>
                                                    <td className="px-6 py-3 text-right text-gray-500">{fmt(r.unique_farmers)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        {summary && (
                                            <tfoot>
                                                <tr className="border-t-2 border-gray-100 bg-lime-50/40">
                                                    <td className="px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-gray-500" colSpan={2}>Total</td>
                                                    <td className="px-4 py-3 text-right font-extrabold text-lime-700 text-base">{fmt(summary.total_fields_registered)}</td>
                                                    <td className="px-4 py-3 text-right font-extrabold text-lime-700 text-base">{fmtAcres(summary.total_acres_registered)}</td>
                                                    <td className="px-4 py-3 text-right text-gray-400">{fmtAcres(summary.avg_field_size_acres)}</td>
                                                    <td className="px-6 py-3 text-right font-extrabold text-lime-700 text-base">{fmt(summary.unique_farmers)}</td>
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

export default FieldGrowthReport;