'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft, Activity, Download, Printer, SlidersHorizontal,
    RotateCcw, Search, Info, FileBarChart, BarChart3,
    Tractor, AlertOctagon, CheckCircle2, Gauge,
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Cell, ReferenceLine,
} from 'recharts';
import api from '@/services/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UtilisationRow {
    harvester_id:          string;
    model_name:            string;
    capacity:              string;
    is_active:             boolean;
    owner_name:            string;
    owner_city:            string;
    availability_slots:    string;
    total_available_hours: string;
    total_booked_hours:    string;
    utilisation_pct:       string;
    total_bookings:        string;
    total_revenue:         string;
}

interface FleetSummary {
    total_harvesters:    string;
    active_harvesters:   string;
    avg_utilisation_pct: string;
    idle_harvesters:     number;
}

interface UtilisationResponse {
    report:        string;
    filters:       UtilisationFilters;
    fleet_summary: FleetSummary;
    data:          UtilisationRow[];
}

interface UtilisationFilters {
    start_date:   string;
    end_date:     string;
    harvester_id: string;
    owner_id:     string;
}

interface ChartDataPoint {
    name:  string;
    pct:   number;
    color: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const today  = new Date().toISOString().split('T')[0];
const sixAgo = new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0];

const DEFAULT_FILTERS: UtilisationFilters = {
    start_date:   sixAgo,
    end_date:     today,
    harvester_id: '',
    owner_id:     '',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

const fmtCurrency = (n: string | number | undefined): string => `LKR ${fmt(n, 2)}`;

const utilColour = (pct: number): string =>
    pct >= 70 ? '#16a34a' : pct >= 40 ? '#f59e0b' : '#ef4444';

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (rows: UtilisationRow[], filters: UtilisationFilters): void => {
    const headers = ['Model', 'Owner', 'City', 'Active', 'Avail hrs', 'Booked hrs', 'Utilisation %', 'Bookings', 'Revenue (LKR)'];
    const lines   = rows.map(r => [
        r.model_name, r.owner_name, r.owner_city,
        r.is_active ? 'Yes' : 'No',
        r.total_available_hours, r.total_booked_hours,
        r.utilisation_pct, r.total_bookings, r.total_revenue,
    ].join(','));
    const csv  = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `utilisation_${filters.start_date}_${filters.end_date}.csv`;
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
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg} ${iconColor}`}>{icon}</div>
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">{label}</p>
            <p className="text-xl font-extrabold text-gray-900 leading-tight truncate">{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
    </div>
);

interface UtilTooltipPayload { value: number; dataKey: string; }
interface UtilTooltipProps { active?: boolean; payload?: UtilTooltipPayload[]; label?: string; }

const UtilTooltip: React.FC<UtilTooltipProps> = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
            <p className="font-bold text-gray-700 mb-1">{label}</p>
            <div className="flex justify-between gap-6">
                <span className="text-gray-500">Utilisation</span>
                <span className="font-bold text-gray-800">{payload[0].value.toFixed(1)}%</span>
            </div>
        </div>
    );
};

const EmptyState: React.FC<{ hasRun: boolean }> = ({ hasRun }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <FileBarChart size={24} className="text-gray-300" />
        </div>
        <p className="text-sm font-bold text-gray-400">
            {hasRun ? 'No data found for the selected filters.' : 'Set your filters and click Run Report.'}
        </p>
    </div>
);

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-red-300/30 focus:border-red-400 ' +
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

const HarvesterUtilisationReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<UtilisationFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<UtilisationResponse | null>(null);

    const handleChange = useCallback((key: keyof UtilisationFilters, value: string) => {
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
            };
            if (filters.harvester_id) params.harvester_id = filters.harvester_id;
            if (filters.owner_id)     params.owner_id     = filters.owner_id;

            const res = await api.get('/mis/harvesters/utilisation', { params });
            setResponse(res.data as UtilisationResponse);
            setHasRun(true);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to load data.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    const fleet      = response?.fleet_summary;
    const rows       = response?.data ?? [];
    const canRun     = !loading && !!filters.start_date && !!filters.end_date;

    const chartData = useMemo((): ChartDataPoint[] =>
        rows.slice(0, 15).map(r => ({
            name:  r.model_name.length > 14 ? `${r.model_name.slice(0, 14)}…` : r.model_name,
            pct:   parseFloat(r.utilisation_pct) || 0,
            color: utilColour(parseFloat(r.utilisation_pct) || 0),
        })),
    [rows]);

    const highPerformers = useMemo(() => rows.filter(r => parseFloat(r.utilisation_pct) >= 70).length, [rows]);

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
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">MIS Reports / Harvesters</p>
                                <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                                    <Activity size={20} className="text-red-500" />Harvester Utilisation
                                </h1>
                            </div>
                        </div>
                        {response && (
                            <div className="flex gap-2">
                                <button onClick={() => exportCSV(rows, filters)} className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm">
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
                                    <SlidersHorizontal size={14} className="text-red-500" />Filters
                                </h2>
                                <button onClick={handleReset} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition">
                                    <RotateCcw size={11} />Reset
                                </button>
                            </div>
                            <div className="p-5 space-y-4" onKeyDown={e => e.key === 'Enter' && canRun && handleApply()}>
                                <FieldLabel label="Start date" htmlFor="hu_start">
                                    <input id="hu_start" type="date" value={filters.start_date} max={filters.end_date}
                                        onChange={e => handleChange('start_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="End date" htmlFor="hu_end">
                                    <input id="hu_end" type="date" value={filters.end_date} min={filters.start_date}
                                        onChange={e => handleChange('end_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="Harvester ID (optional)" htmlFor="hu_harvester">
                                    <input id="hu_harvester" type="text" placeholder="Paste UUID…" value={filters.harvester_id}
                                        onChange={e => handleChange('harvester_id', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="Owner ID (optional)" htmlFor="hu_owner">
                                    <input id="hu_owner" type="text" placeholder="Paste UUID…" value={filters.owner_id}
                                        onChange={e => handleChange('owner_id', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <button onClick={handleApply} disabled={!canRun}
                                    className={`w-full flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl transition-all duration-200 ${canRun ? 'bg-red-500 text-white hover:bg-red-600 shadow-sm' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
                                    {loading
                                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading…</>
                                        : <><Search size={15} />Run Report</>}
                                </button>
                            </div>
                        </div>
                        {hasRun && fleet && (
                            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs print:hidden">
                                <p className="flex items-center gap-1 font-bold text-red-800 mb-1"><Info size={11} />Fleet summary</p>
                                <p className="text-red-700">{fmt(fleet.active_harvesters)} active of {fmt(fleet.total_harvesters)}</p>
                                <p className="text-red-700">Avg utilisation: {fmt(fleet.avg_utilisation_pct, 1)}%</p>
                                <p className="text-amber-700 font-bold">{fleet.idle_harvesters} idle (&lt;20%)</p>
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {fleet && (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <KpiCard label="Total harvesters" value={fmt(fleet.total_harvesters)} sub={`${fmt(fleet.active_harvesters)} active`}
                                    icon={<Tractor size={18} />} iconBg="bg-red-50" iconColor="text-red-500" />
                                <KpiCard label="Avg utilisation" value={`${fmt(fleet.avg_utilisation_pct, 1)}%`} sub="across all machines"
                                    icon={<Gauge size={18} />} iconBg="bg-blue-50" iconColor="text-blue-600" />
                                <KpiCard label="Idle harvesters" value={fmt(fleet.idle_harvesters)} sub="below 20% utilisation"
                                    icon={<AlertOctagon size={18} />} iconBg="bg-amber-50" iconColor="text-amber-600" />
                                <KpiCard label="High performers" value={fmt(highPerformers)} sub="at or above 70%"
                                    icon={<CheckCircle2 size={18} />} iconBg="bg-green-50" iconColor="text-green-600" />
                            </div>
                        )}

                        {/* Utilisation chart */}
                        {chartData.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-red-500" />
                                        Utilisation % — top {chartData.length} harvesters
                                    </h2>
                                    <div className="flex gap-3 text-[10px]">
                                        {[
                                            { c: '#16a34a', l: '≥70% Good'  },
                                            { c: '#f59e0b', l: '40–69% Fair'},
                                            { c: '#ef4444', l: '<40% Idle'  },
                                        ].map(x => (
                                            <span key={x.l} className="flex items-center gap-1 text-gray-500">
                                                <span className="w-2 h-2 rounded-full" style={{ background: x.c }} />{x.l}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 24 }} barCategoryGap="28%">
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#9ca3af' }} tickLine={false} axisLine={false} angle={-35} textAnchor="end" interval={0} />
                                                <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                                <ReferenceLine y={70} stroke="#16a34a" strokeDasharray="4 4" strokeOpacity={0.5} />
                                                <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.5} />
                                                <Tooltip content={<UtilTooltip />} cursor={{ fill: '#f9fafb' }} />
                                                <Bar dataKey="pct" radius={[4, 4, 0, 0]} maxBarSize={40}>
                                                    {chartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Data table */}
                        {rows.length > 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <Tractor size={14} className="text-red-500" />All harvesters
                                    </h2>
                                    <span className="text-[10px] text-gray-400">{rows.length} machines</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Model', 'Owner / City', 'Status', 'Avail hrs', 'Booked hrs', 'Utilisation', 'Bookings', 'Revenue'].map((h, i) => (
                                                    <th key={h} className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i <= 2 ? 'text-left' : 'text-right'} ${i === 0 ? 'px-6' : i === 7 ? 'pr-6 pl-4' : 'px-4'}`}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map(r => {
                                                const pct   = parseFloat(r.utilisation_pct) || 0;
                                                const color = utilColour(pct);
                                                return (
                                                    <tr key={r.harvester_id} className="hover:bg-gray-50/60 transition-colors">
                                                        <td className="px-6 py-3">
                                                            <p className="text-sm font-bold text-gray-800 whitespace-nowrap">{r.model_name}</p>
                                                            <p className="text-[10px] text-gray-400">Cap: {r.capacity}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="text-xs font-bold text-gray-700">{r.owner_name}</p>
                                                            <p className="text-[10px] text-gray-400">{r.owner_city}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-400'}`}>
                                                                {r.is_active ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-gray-600 font-medium">{fmt(r.total_available_hours, 1)}h</td>
                                                        <td className="px-4 py-3 text-right text-gray-600 font-medium">{fmt(r.total_booked_hours, 1)}h</td>
                                                        <td className="px-4 py-3 text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <div className="w-16 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                                                                    <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
                                                                </div>
                                                                <span className="text-xs font-bold w-10 text-right" style={{ color }}>{pct.toFixed(1)}%</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-gray-800">{fmt(r.total_bookings)}</td>
                                                        <td className="px-6 py-3 text-right font-bold text-gray-800">{fmtCurrency(r.total_revenue)}</td>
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

export default HarvesterUtilisationReport;