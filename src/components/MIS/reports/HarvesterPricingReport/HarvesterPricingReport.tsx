'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft, Tag, Download, Printer, SlidersHorizontal,
    RotateCcw, Search, FileBarChart, BarChart3,
    Receipt, Activity, Tractor,
} from 'lucide-react';
import api from '@/services/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type RateType  = 'PER_AREA' | 'PER_HOUR' | '';
type ActiveFilter = 'true' | 'false' | '';

interface PricingRow {
    harvester_id:       string;
    model_name:         string;
    description:        string;
    capacity:           string;
    is_active:          boolean;
    owner_name:         string;
    owner_city:         string;
    owner_email:        string;
    pricing_id:         string;
    rate_type:          string;
    price_per_unit:     string;
    currency:           string;
    total_bookings:     string;
    completed_bookings: string;
    total_revenue:      string;
}

interface PricingStats {
    total_harvesters:    string;
    active_harvesters:   string;
    total_pricing_rules: string;
    avg_price_per_area:  string;
    avg_price_per_hour:  string;
    min_price:           string;
    max_price:           string;
}

interface PricingResponse {
    report:        string;
    filters:       PricingFilters;
    pricing_stats: PricingStats;
    data:          PricingRow[];
}

interface PricingFilters {
    rate_type:   RateType;
    currency:    string;
    active_only: ActiveFilter;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

const fmtCurrency = (n: string | number | undefined): string => `LKR ${fmt(n, 2)}`;

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (rows: PricingRow[], stats: PricingStats): void => {
    const headers = ['Model', 'Owner', 'City', 'Active', 'Rate Type', 'Price/Unit', 'Currency', 'Total Bookings', 'Completed', 'Revenue (LKR)'];
    const lines   = rows.map(r => [
        r.model_name, r.owner_name, r.owner_city,
        r.is_active ? 'Yes' : 'No',
        r.rate_type, r.price_per_unit, r.currency,
        r.total_bookings, r.completed_bookings, r.total_revenue,
    ].join(','));
    const csv  = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'pricing-overview.csv';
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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg} ${iconColor}`}>{icon}</div>
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">{label}</p>
            <p className="text-lg font-extrabold text-gray-900 truncate">{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
    </div>
);

const EmptyState: React.FC<{ hasRun: boolean }> = ({ hasRun }) => (
    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm text-center">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <FileBarChart size={24} className="text-gray-300" />
        </div>
        <p className="text-sm font-bold text-gray-400">
            {hasRun ? 'No data found for the selected filters.' : 'Click "Load Pricing" to view all harvesters.'}
        </p>
    </div>
);

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-pink-300/30 focus:border-pink-400 ' +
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

const HarvesterPricingReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<PricingFilters>({ rate_type: '', currency: '', active_only: '' });
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<PricingResponse | null>(null);

    const handleChange = useCallback(<K extends keyof PricingFilters>(key: K, value: PricingFilters[K]) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleReset = useCallback(() => {
        setFilters({ rate_type: '', currency: '', active_only: '' });
        setResponse(null);
        setHasRun(false);
    }, []);

    const handleApply = useCallback(async () => {
        setLoading(true);
        try {
            const params: Record<string, string> = {};
            if (filters.rate_type)   params.rate_type   = filters.rate_type;
            if (filters.currency)    params.currency    = filters.currency;
            if (filters.active_only) params.active_only = filters.active_only;

            const res = await api.get('/mis/harvesters/pricing', { params });
            setResponse(res.data as PricingResponse);
            setHasRun(true);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to load data.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    const rows  = response?.data ?? [];
    const stats = response?.pricing_stats;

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
                                    <Tag size={20} className="text-pink-600" />Harvester Pricing Overview
                                </h1>
                            </div>
                        </div>
                        {response && (
                            <div className="flex gap-2">
                                <button onClick={() => exportCSV(rows, stats!)} className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm">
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
                                    <SlidersHorizontal size={14} className="text-pink-600" />Filters
                                </h2>
                                <button onClick={handleReset} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition">
                                    <RotateCcw size={11} />Reset
                                </button>
                            </div>
                            <div className="p-5 space-y-4">
                                <FieldLabel label="Rate type" htmlFor="po_rate">
                                    <select id="po_rate" value={filters.rate_type}
                                        onChange={e => handleChange('rate_type', e.target.value as RateType)} className={inputCls}>
                                        <option value="">All rate types</option>
                                        <option value="PER_AREA">Per Area</option>
                                        <option value="PER_HOUR">Per Hour</option>
                                    </select>
                                </FieldLabel>
                                <FieldLabel label="Currency" htmlFor="po_currency">
                                    <input id="po_currency" type="text" placeholder="e.g. LKR" value={filters.currency}
                                        onChange={e => handleChange('currency', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="Account status" htmlFor="po_active">
                                    <select id="po_active" value={filters.active_only}
                                        onChange={e => handleChange('active_only', e.target.value as ActiveFilter)} className={inputCls}>
                                        <option value="">All harvesters</option>
                                        <option value="true">Active only</option>
                                    </select>
                                </FieldLabel>
                                <button onClick={handleApply} disabled={loading}
                                    className="w-full flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl bg-pink-600 text-white hover:bg-pink-700 shadow-sm transition disabled:opacity-50">
                                    {loading
                                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading…</>
                                        : <><Search size={15} />Load Pricing</>}
                                </button>
                                <p className="text-[10px] text-gray-400 text-center">No date range — reflects current pricing state</p>
                            </div>
                        </div>
                        {stats && (
                            <div className="bg-pink-50 border border-pink-100 rounded-xl p-3 text-xs print:hidden">
                                <p className="font-bold text-pink-800 mb-1.5">Fleet pricing stats</p>
                                <div className="space-y-1">
                                    <p className="text-pink-700">{fmt(stats.active_harvesters)} active of {fmt(stats.total_harvesters)}</p>
                                    <p className="text-pink-700">Avg per area: {fmtCurrency(stats.avg_price_per_area)}</p>
                                    <p className="text-pink-700">Avg per hour: {fmtCurrency(stats.avg_price_per_hour)}</p>
                                    <p className="text-pink-700">Range: {fmtCurrency(stats.min_price)} – {fmtCurrency(stats.max_price)}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {stats && (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <KpiCard label="Total harvesters" value={fmt(stats.total_harvesters)} sub={`${fmt(stats.active_harvesters)} active`}
                                    icon={<Tractor size={18} />} iconBg="bg-pink-50" iconColor="text-pink-600" />
                                <KpiCard label="Pricing rules" value={fmt(stats.total_pricing_rules)} sub="configured"
                                    icon={<Tag size={18} />} iconBg="bg-purple-50" iconColor="text-purple-600" />
                                <KpiCard label="Avg / area" value={fmtCurrency(stats.avg_price_per_area)} sub="PER_AREA rate"
                                    icon={<Receipt size={18} />} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
                                <KpiCard label="Avg / hour" value={fmtCurrency(stats.avg_price_per_hour)} sub="PER_HOUR rate"
                                    icon={<Activity size={18} />} iconBg="bg-sky-50" iconColor="text-sky-600" />
                            </div>
                        )}

                        {rows.length > 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-pink-600" />All harvesters with pricing
                                    </h2>
                                    <span className="text-[10px] text-gray-400">{rows.length} records</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Model', 'Owner / City', 'Status', 'Rate type', 'Price / unit', 'Bookings', 'Completed', 'Revenue'].map((h, i) => (
                                                    <th key={h} className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i <= 3 ? 'text-left' : 'text-right'} ${i === 0 ? 'px-6' : i === 7 ? 'pr-6 pl-4' : 'px-4'}`}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {rows.map(r => (
                                                <tr key={`${r.harvester_id}-${r.pricing_id}`} className={`hover:bg-gray-50/60 transition-colors ${!r.is_active ? 'opacity-50' : ''}`}>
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
                                                    <td className="px-4 py-3">
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.rate_type === 'PER_AREA' ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'}`}>
                                                            {r.rate_type === 'PER_AREA' ? 'Per Area' : 'Per Hour'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-bold text-pink-700">{r.currency} {fmt(r.price_per_unit, 2)}</td>
                                                    <td className="px-4 py-3 text-right text-gray-600">{fmt(r.total_bookings)}</td>
                                                    <td className="px-4 py-3 text-right text-green-600 font-medium">{fmt(r.completed_bookings)}</td>
                                                    <td className="px-6 py-3 text-right font-bold text-gray-800">{fmtCurrency(r.total_revenue)}</td>
                                                </tr>
                                            ))}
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

export default HarvesterPricingReport;