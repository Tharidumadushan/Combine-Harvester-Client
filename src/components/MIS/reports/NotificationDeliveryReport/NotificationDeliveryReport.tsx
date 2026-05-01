'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft, Bell, Download, Printer, SlidersHorizontal,
    RotateCcw, Search, Info, FileBarChart, BarChart3,
    CheckCircle, XCircle, AlertTriangle, MessageSquare, Send,
} from 'lucide-react';
import api from '@/services/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type NotifChannel = 'SMS' | 'EMAIL' | 'PUSH' | '';
type NotifStatus  = 'PENDING' | 'SENT' | 'FAILED' | '';

interface NotifRow {
    channel:            string;
    status:             string;
    count:              string;
    pct_within_channel: string;
    pct_of_total:       string;
}

interface ChannelSummary {
    channel:       string;
    total:         string;
    sent:          string;
    failed:        string;
    pending:       string;
    delivery_rate: string;
}

interface NotifSummary {
    total_notifications:      string;
    total_sent:               string;
    total_failed:             string;
    total_pending:            string;
    overall_delivery_rate:    string;
    unique_bookings_notified: string;
}

interface NotifResponse {
    report:          string;
    filters:         NotifFilters;
    summary:         NotifSummary;
    channel_summary: ChannelSummary[];
    data:            NotifRow[];
}

interface NotifFilters {
    start_date: string;
    end_date:   string;
    channel:    NotifChannel;
    status:     NotifStatus;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const today  = new Date().toISOString().split('T')[0];
const sixAgo = new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0];

const DEFAULT_FILTERS: NotifFilters = {
    start_date: sixAgo,
    end_date:   today,
    channel:    '',
    status:     '',
};

const CHANNEL_COLORS: Record<string, string> = {
    EMAIL: '#0891b2',
    SMS:   '#7c3aed',
    PUSH:  '#059669',
};

const CHANNEL_ICONS: Record<string, React.ReactNode> = {
    EMAIL: <MessageSquare size={16} />,
    SMS:   <Send size={16} />,
    PUSH:  <Bell size={16} />,
};

const STATUS_COLORS: Record<string, string> = {
    SENT:    '#16a34a',
    FAILED:  '#dc2626',
    PENDING: '#f59e0b',
};

const STATUS_LABELS: Record<string, string> = {
    SENT:    'Sent',
    FAILED:  'Failed',
    PENDING: 'Pending',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined, dec = 0): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

interface DeliveryGrade { label: string; color: string; }

const deliveryGrade = (rate: number): DeliveryGrade => {
    if (rate >= 90) return { label: 'Excellent', color: 'text-green-600 bg-green-50' };
    if (rate >= 70) return { label: 'Good',      color: 'text-blue-600 bg-blue-50'   };
    if (rate >= 50) return { label: 'Fair',      color: 'text-amber-600 bg-amber-50' };
    return               { label: 'Poor',      color: 'text-red-600 bg-red-50'     };
};

// ─── CSV export ───────────────────────────────────────────────────────────────

const exportCSV = (data: NotifRow[], summary: NotifSummary, filters: NotifFilters): void => {
    const headers = ['Channel', 'Status', 'Count', '% Within Channel', '% Of Total'];
    const lines   = data.map(r =>
        [r.channel, r.status, r.count, r.pct_within_channel, r.pct_of_total].join(',')
    );
    const summaryLines = [
        '',
        `Overall Delivery Rate,${summary.overall_delivery_rate}%`,
        `Total Sent,${summary.total_sent}`,
        `Total Failed,${summary.total_failed}`,
        `Total Pending,${summary.total_pending}`,
        `Date Range,${filters.start_date} to ${filters.end_date}`,
    ];
    const csv  = [headers.join(','), ...lines, ...summaryLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `notifications_${filters.start_date}_${filters.end_date}.csv`;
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
            <p className="text-xl font-extrabold text-gray-900 truncate">{value}</p>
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
            {hasRun ? 'No data found.' : 'Set filters and run report.'}
        </p>
    </div>
);

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-cyan-300/30 focus:border-cyan-500 ' +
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

const NotificationDeliveryReport: React.FC = () => {
    const router = useRouter();

    const [filters,  setFilters]  = useState<NotifFilters>(DEFAULT_FILTERS);
    const [loading,  setLoading]  = useState(false);
    const [hasRun,   setHasRun]   = useState(false);
    const [response, setResponse] = useState<NotifResponse | null>(null);

    const handleChange = useCallback(<K extends keyof NotifFilters>(key: K, value: NotifFilters[K]) => {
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
            if (filters.channel) params.channel = filters.channel;
            if (filters.status)  params.status  = filters.status;

            const res = await api.get('/mis/operations/notifications', { params });
            setResponse(res.data as NotifResponse);
            setHasRun(true);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to load data.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    const summary        = response?.summary;
    const channelSummary = response?.channel_summary ?? [];
    const data           = response?.data ?? [];
    const canRun         = !loading && !!filters.start_date && !!filters.end_date;
    const overallRate    = parseFloat(summary?.overall_delivery_rate ?? '0');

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
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">MIS Reports / Operations</p>
                                <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                                    <Bell size={20} className="text-cyan-600" />Notification Delivery Report
                                </h1>
                            </div>
                        </div>
                        {response && (
                            <div className="flex gap-2">
                                <button onClick={() => exportCSV(data, summary!, filters)} className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm">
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
                                    <SlidersHorizontal size={14} className="text-cyan-600" />Filters
                                </h2>
                                <button onClick={handleReset} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition">
                                    <RotateCcw size={11} />Reset
                                </button>
                            </div>
                            <div className="p-5 space-y-4" onKeyDown={e => e.key === 'Enter' && canRun && handleApply()}>
                                <FieldLabel label="Start date" htmlFor="nd_start">
                                    <input id="nd_start" type="date" value={filters.start_date} max={filters.end_date}
                                        onChange={e => handleChange('start_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="End date" htmlFor="nd_end">
                                    <input id="nd_end" type="date" value={filters.end_date} min={filters.start_date}
                                        onChange={e => handleChange('end_date', e.target.value)} className={inputCls} />
                                </FieldLabel>
                                <FieldLabel label="Channel" htmlFor="nd_channel">
                                    <select id="nd_channel" value={filters.channel}
                                        onChange={e => handleChange('channel', e.target.value as NotifChannel)} className={inputCls}>
                                        <option value="">All channels</option>
                                        <option value="EMAIL">Email</option>
                                        <option value="SMS">SMS</option>
                                        <option value="PUSH">Push</option>
                                    </select>
                                </FieldLabel>
                                <FieldLabel label="Delivery status" htmlFor="nd_status">
                                    <select id="nd_status" value={filters.status}
                                        onChange={e => handleChange('status', e.target.value as NotifStatus)} className={inputCls}>
                                        <option value="">All statuses</option>
                                        <option value="SENT">Sent</option>
                                        <option value="FAILED">Failed</option>
                                        <option value="PENDING">Pending</option>
                                    </select>
                                </FieldLabel>
                                <button onClick={handleApply} disabled={!canRun}
                                    className={`w-full flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl transition-all duration-200 ${canRun ? 'bg-cyan-600 text-white hover:bg-cyan-700 shadow-sm' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
                                    {loading
                                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading…</>
                                        : <><Search size={15} />Run Report</>}
                                </button>
                            </div>
                        </div>

                        {/* Overall delivery rate card */}
                        {summary && (
                            <div className={`rounded-xl p-4 border ${overallRate >= 90 ? 'bg-green-50 border-green-100' : overallRate >= 70 ? 'bg-cyan-50 border-cyan-100' : 'bg-red-50 border-red-100'}`}>
                                <p className="flex items-center gap-1 font-bold text-gray-800 mb-1 text-xs">
                                    <Info size={11} />Overall delivery rate
                                </p>
                                <p className="text-3xl font-extrabold text-gray-900">{summary.overall_delivery_rate}%</p>
                                <p className="text-xs text-gray-500 mt-0.5">{fmt(summary.total_notifications)} total notifications</p>
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {/* KPI cards */}
                        {summary && (
                            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                                <KpiCard label="Total sent" value={fmt(summary.total_sent)} sub={`of ${fmt(summary.total_notifications)} total`}
                                    icon={<CheckCircle size={18} />} iconBg="bg-green-50" iconColor="text-green-600" />
                                <KpiCard label="Failed" value={fmt(summary.total_failed)} sub="delivery failures"
                                    icon={<XCircle size={18} />} iconBg="bg-red-50" iconColor="text-red-500" />
                                <KpiCard label="Pending" value={fmt(summary.total_pending)} sub="awaiting delivery"
                                    icon={<AlertTriangle size={18} />} iconBg="bg-amber-50" iconColor="text-amber-500" />
                                <KpiCard label="Bookings notified" value={fmt(summary.unique_bookings_notified)} sub="unique bookings"
                                    icon={<Bell size={18} />} iconBg="bg-cyan-50" iconColor="text-cyan-600" />
                            </div>
                        )}

                        {/* Per-channel cards */}
                        {channelSummary.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {channelSummary.map(c => {
                                    const rate  = parseFloat(c.delivery_rate) || 0;
                                    const grade = deliveryGrade(rate);
                                    const color = CHANNEL_COLORS[c.channel] ?? '#9ca3af';
                                    return (
                                        <div key={c.channel} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                                                        style={{ background: `${color}18`, color }}>
                                                        {CHANNEL_ICONS[c.channel] ?? <Bell size={16} />}
                                                    </div>
                                                    <span className="text-sm font-bold text-gray-800">{c.channel}</span>
                                                </div>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${grade.color}`}>
                                                    {grade.label}
                                                </span>
                                            </div>
                                            <p className="text-3xl font-extrabold mb-1" style={{ color }}>{rate.toFixed(1)}%</p>
                                            <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden mb-3">
                                                <div className="h-full rounded-full transition-all duration-700"
                                                    style={{ width: `${rate}%`, background: color }} />
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 text-center">
                                                {[
                                                    { l: 'Sent',    v: c.sent,    c: 'text-green-600' },
                                                    { l: 'Failed',  v: c.failed,  c: 'text-red-500'   },
                                                    { l: 'Pending', v: c.pending, c: 'text-amber-500' },
                                                ].map(x => (
                                                    <div key={x.l}>
                                                        <p className="text-[9px] font-bold text-gray-400 uppercase">{x.l}</p>
                                                        <p className={`text-sm font-extrabold ${x.c}`}>{fmt(x.v)}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Breakdown matrix table */}
                        {data.length > 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <BarChart3 size={14} className="text-cyan-600" />Channel × status breakdown
                                    </h2>
                                    <span className="text-[10px] text-gray-400">{data.length} rows</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Channel', 'Status', 'Count', '% Within channel', '% Of total'].map((h, i) => (
                                                    <th key={h} className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i <= 1 ? 'text-left' : 'text-right'} ${i === 0 ? 'px-6' : i === 4 ? 'pr-6 pl-4' : 'px-4'}`}>{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {data.map((row, i) => {
                                                const sc  = STATUS_COLORS[row.status]  ?? '#9ca3af';
                                                const cc  = CHANNEL_COLORS[row.channel] ?? '#9ca3af';
                                                const pct = parseFloat(row.pct_within_channel) || 0;
                                                return (
                                                    <tr key={i} className="hover:bg-gray-50/60 transition-colors">
                                                        <td className="px-6 py-3">
                                                            <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: cc }}>
                                                                {CHANNEL_ICONS[row.channel]}{row.channel}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                                                                style={{ background: `${sc}18`, color: sc }}>
                                                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: sc }} />
                                                                {STATUS_LABELS[row.status] ?? row.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-gray-800">{fmt(row.count)}</td>
                                                        <td className="px-4 py-3 text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <div className="w-16 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                                                                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: sc }} />
                                                                </div>
                                                                <span className="text-xs font-bold text-gray-700 w-10 text-right">{pct.toFixed(1)}%</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-3 text-right text-gray-500 text-xs">
                                                            {parseFloat(row.pct_of_total).toFixed(1)}%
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

export default NotificationDeliveryReport;