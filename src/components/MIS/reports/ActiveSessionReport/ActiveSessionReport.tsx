'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
    ArrowLeft, ShieldCheck, RefreshCw, SlidersHorizontal, RotateCcw,
    Clock, AlertTriangle, Wifi, Copy, Check,
    Users, Shield, Tractor as TractorIcon,
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Cell,
} from 'recharts';
import api from '@/services/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type UserRole = 'FARMER' | 'HARVESTER_OWNER' | 'SYSTEM_ADMIN';

interface ByRoleRow {
    role:             UserRole;
    active_sessions:  string;
    expiring_soon:    string;
    earliest_expiry:  string;
    latest_expiry:    string;
}

interface SessionTotals {
    total_active_sessions: string;
    expiring_soon:         string;
    unique_users_online:   string;
}

interface RecentToken {
    token_id:   string;
    issued_at:  string;
    expires_at: string;
    role:       UserRole;
    email:      string;
    user_name:  string;
}

interface SessionResponse {
    report:         string;
    as_of:          string;
    filters:        SessionFilters;
    session_totals: SessionTotals;
    by_role:        ByRoleRow[];
    recent_tokens:  RecentToken[];
}

interface SessionFilters {
    role:                  string;
    expiring_within_hours: number;
}

interface ChartDataPoint {
    name:     string;
    sessions: number;
    expiring: number;
    color:    string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

interface RoleConfig {
    label: string;
    bg:    string;
    text:  string;
    icon:  React.ReactNode;
    bar:   string;
}

const ROLE_CONFIG: Record<UserRole, RoleConfig> = {
    FARMER:          { label: 'Farmers',          bg: 'bg-amber-50',  text: 'text-amber-700',  icon: <Users size={16} />,      bar: '#f59e0b' },
    HARVESTER_OWNER: { label: 'Harvester Owners', bg: 'bg-orange-50', text: 'text-orange-700', icon: <TractorIcon size={16} />, bar: '#f97316' },
    SYSTEM_ADMIN:           { label: 'Admins',            bg: 'bg-purple-50', text: 'text-purple-700', icon: <Shield size={16} />,     bar: '#8b5cf6' },
};

const EXPIRY_OPTIONS: { value: number; label: string }[] = [
    { value: 1,   label: '1 hour'   },
    { value: 6,   label: '6 hours'  },
    { value: 12,  label: '12 hours' },
    { value: 24,  label: '24 hours' },
    { value: 48,  label: '48 hours' },
    { value: 72,  label: '72 hours' },
    { value: 168, label: '7 days'   },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: string | number | undefined): string => {
    const num = parseFloat(String(n ?? 0));
    return isNaN(num) ? '—' : num.toLocaleString('en-LK');
};

const fmtDateTime = (iso: string): { date: string; time: string } => {
    const d = new Date(iso);
    return {
        date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: d.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' }),
    };
};

const fmtAgo = (iso: string): string => {
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60)   return `${s}s ago`;
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    return `${Math.floor(s / 3600)}h ago`;
};

const fmtTimeUntil = (iso: string): string => {
    const s = Math.floor((new Date(iso).getTime() - Date.now()) / 1000);
    if (s < 0)     return 'Expired';
    if (s < 3600)  return `${Math.floor(s / 60)}m`;
    if (s < 86400) return `${Math.floor(s / 3600)}h`;
    return `${Math.floor(s / 86400)}d`;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const CopyUUID: React.FC<{ uuid: string }> = ({ uuid }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(uuid);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // clipboard unavailable — silently ignore
        }
    };
    return (
        <button onClick={handleCopy} className="inline-flex items-center gap-1.5 group" title={uuid}>
            <span className="text-xs font-mono text-gray-500 group-hover:text-gray-800 transition">
                {uuid.slice(0, 8)}…{uuid.slice(-4)}
            </span>
            {copied
                ? <Check size={11} className="text-green-500" />
                : <Copy size={11} className="text-gray-300 group-hover:text-gray-500 transition" />}
        </button>
    );
};

interface BarTooltipPayload {
    name:     string;
    value:    number;
    dataKey:  string;
}

interface BarTooltipProps {
    active?:  boolean;
    payload?: BarTooltipPayload[];
    label?:   string;
}

const BarTooltip: React.FC<BarTooltipProps> = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs min-w-[160px]">
            <p className="font-bold text-gray-700 mb-2 pb-1 border-b border-gray-100">{label}</p>
            {payload.map(p => (
                <div key={p.dataKey} className="flex justify-between gap-4 py-0.5">
                    <span className="text-gray-500">{p.dataKey === 'sessions' ? 'Active' : 'Expiring soon'}</span>
                    <span className="font-bold text-gray-800">{p.value}</span>
                </div>
            ))}
        </div>
    );
};

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-slate-400/30 focus:border-slate-500 transition';

const FieldLabel: React.FC<{ label: string; htmlFor: string; children: React.ReactNode }> = ({
    label, htmlFor, children,
}) => (
    <div className="flex flex-col gap-1.5">
        <label htmlFor={htmlFor} className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{label}</label>
        {children}
    </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const ActiveSessionReport: React.FC = () => {
    const router = useRouter();

    const [filters, setFilters] = useState<SessionFilters>({ role: '', expiring_within_hours: 24 });
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<SessionResponse | null>(null);
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

    const fetchData = useCallback(async (currentFilters: SessionFilters): Promise<void> => {
        setLoading(true);
        try {
            const params: Record<string, string | number> = {
                expiring_within_hours: currentFilters.expiring_within_hours,
            };
            if (currentFilters.role) params.role = currentFilters.role;
            const res = await api.get('/mis/operations/sessions', { params });
            setResponse(res.data as SessionResponse);
            setLastRefresh(new Date());
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to load session data.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch on mount
    useEffect(() => { fetchData(filters); }, []);

    // Auto-refresh every 30s
    useEffect(() => {
        if (!autoRefresh) return;
        const id = setInterval(() => fetchData(filters), 30_000);
        return () => clearInterval(id);
    }, [autoRefresh, filters, fetchData]);

    const handleChange = useCallback((key: keyof SessionFilters, value: string | number) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleReset = useCallback(() => {
        const reset: SessionFilters = { role: '', expiring_within_hours: 24 };
        setFilters(reset);
        fetchData(reset);
    }, [fetchData]);

    const totals = response?.session_totals;
    const byRole = response?.by_role ?? [];
    const tokens = response?.recent_tokens ?? [];

    const chartData: ChartDataPoint[] = byRole.map(r => ({
        name:     ROLE_CONFIG[r.role]?.label ?? r.role,
        sessions: parseInt(r.active_sessions, 10) || 0,
        expiring: parseInt(r.expiring_soon, 10)   || 0,
        color:    ROLE_CONFIG[r.role]?.bar ?? '#9ca3af',
    }));

    const totalSessions = parseInt(totals?.total_active_sessions ?? '0', 10) || 1;
    const expiringSoonCount = parseInt(totals?.expiring_soon ?? '0', 10);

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
                                    <ShieldCheck size={20} className="text-slate-600" />Active Session Audit
                                </h1>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {lastRefresh && (
                                <span className="text-xs text-gray-400 hidden sm:block">
                                    Updated {fmtAgo(lastRefresh.toISOString())}
                                </span>
                            )}
                            <button
                                onClick={() => setAutoRefresh(prev => !prev)}
                                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition ${autoRefresh ? 'bg-green-50 border-green-200 text-green-700' : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'}`}
                            >
                                <Wifi size={13} className={autoRefresh ? 'animate-pulse' : ''} />
                                {autoRefresh ? 'Live' : 'Auto-refresh'}
                            </button>
                            <button
                                onClick={() => fetchData(filters)}
                                disabled={loading}
                                className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition shadow-sm disabled:opacity-50"
                            >
                                <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />Refresh
                            </button>
                        </div>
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
                                    <SlidersHorizontal size={14} className="text-slate-500" />Filters
                                </h2>
                                <button onClick={handleReset} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition">
                                    <RotateCcw size={11} />Reset
                                </button>
                            </div>
                            <div className="p-5 space-y-4">
                                <FieldLabel label="Role" htmlFor="as_role">
                                    <select id="as_role" value={filters.role}
                                        onChange={e => handleChange('role', e.target.value)} className={inputCls}>
                                        <option value="">All roles</option>
                                        <option value="FARMER">Farmer</option>
                                        <option value="HARVESTER_OWNER">Harvester Owner</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </FieldLabel>
                                <FieldLabel label="Expiring within" htmlFor="as_hours">
                                    <select id="as_hours" value={filters.expiring_within_hours}
                                        onChange={e => handleChange('expiring_within_hours', parseInt(e.target.value, 10))} className={inputCls}>
                                        {EXPIRY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                    </select>
                                </FieldLabel>
                                <button
                                    onClick={() => fetchData(filters)}
                                    disabled={loading}
                                    className="w-full flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl bg-slate-700 text-white hover:bg-slate-800 shadow-sm transition disabled:opacity-50"
                                >
                                    {loading
                                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Loading…</>
                                        : <><RefreshCw size={15} />Refresh Now</>}
                                </button>
                                <p className="text-[10px] text-gray-400 text-center">
                                    No date range — this report shows live state
                                </p>
                            </div>
                        </div>

                        {/* Live status indicator */}
                        {response?.as_of && (
                            <div className={`rounded-xl p-3 text-xs border ${autoRefresh ? 'bg-green-50 border-green-100 text-green-800' : 'bg-gray-50 border-gray-100 text-gray-600'}`}>
                                <p className="flex items-center gap-1 font-bold mb-0.5">
                                    {autoRefresh ? <><Wifi size={10} className="animate-pulse" />Live — refreshing every 30s</> : <><Clock size={10} />Snapshot</>}
                                </p>
                                <p>As of: {fmtDateTime(response.as_of).time}</p>
                            </div>
                        )}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0 space-y-6">

                        {/* KPI cards */}
                        {totals && (
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center"><ShieldCheck size={18} /></div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Active sessions</p>
                                        <p className="text-2xl font-extrabold text-gray-900">{fmt(totals.total_active_sessions)}</p>
                                        <p className="text-xs text-gray-400">{fmt(totals.unique_users_online)} unique users</p>
                                    </div>
                                </div>
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><Clock size={18} /></div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Expiring soon</p>
                                        <p className="text-2xl font-extrabold text-gray-900">{fmt(totals.expiring_soon)}</p>
                                        <p className="text-xs text-gray-400">within {filters.expiring_within_hours}h</p>
                                    </div>
                                </div>
                                <div className={`rounded-2xl border shadow-sm p-5 flex items-start gap-4 ${expiringSoonCount > 0 ? 'bg-amber-50 border-amber-100' : 'bg-white border-gray-100'}`}>
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${expiringSoonCount > 0 ? 'bg-amber-100 text-amber-600' : 'bg-gray-50 text-gray-400'}`}>
                                        <AlertTriangle size={18} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Expiry alert</p>
                                        <p className="text-sm font-bold text-gray-800">
                                            {expiringSoonCount > 0 ? `${fmt(totals.expiring_soon)} sessions expiring` : 'No urgent expiries'}
                                        </p>
                                        <p className="text-xs text-gray-400">next {filters.expiring_within_hours}h</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* By-role breakdown + chart */}
                        {byRole.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Role cards */}
                                <div className="space-y-3">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-1">Sessions by role</p>
                                    {byRole.map(r => {
                                        const cfg  = ROLE_CONFIG[r.role];
                                        const pct  = (parseInt(r.active_sessions, 10) / totalSessions) * 100;
                                        return (
                                            <div key={r.role} className={`rounded-2xl border p-4 ${cfg.bg} border-transparent`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className={cfg.text}>{cfg.icon}</span>
                                                        <span className={`text-sm font-bold ${cfg.text}`}>{cfg.label}</span>
                                                    </div>
                                                    <span className="text-2xl font-extrabold text-gray-900">{fmt(r.active_sessions)}</span>
                                                </div>
                                                <div className="h-1.5 rounded-full bg-white/60 overflow-hidden mb-2">
                                                    <div className="h-full rounded-full transition-all duration-700"
                                                        style={{ width: `${pct}%`, background: cfg.bar }} />
                                                </div>
                                                <div className="flex justify-between text-[10px] text-gray-500">
                                                    <span>{pct.toFixed(1)}% of total</span>
                                                    <span className="text-amber-700 font-bold">{fmt(r.expiring_soon)} expiring soon</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Bar chart */}
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Active vs expiring</p>
                                    <div className="h-52">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }} barCategoryGap="36%" barGap={3}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                                                <Tooltip content={<BarTooltip />} cursor={{ fill: '#f9fafb' }} />
                                                <Bar dataKey="sessions" name="Active" radius={[3, 3, 0, 0]} maxBarSize={40}>
                                                    {chartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                                </Bar>
                                                <Bar dataKey="expiring" name="Expiring soon" fill="#fbbf24" radius={[3, 3, 0, 0]} maxBarSize={40} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Recent tokens table */}
                        {tokens.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                                        <AlertTriangle size={14} className="text-amber-500" />20 most recently issued tokens
                                    </h2>
                                    <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-1 rounded-lg font-bold">Anomaly detection</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-gray-50/80 border-b border-gray-100">
                                                {['Issued', 'User', 'Role', 'Expires in', 'Token ID'].map((h, i) => (
                                                    <th key={h} className={`text-[10px] font-bold uppercase tracking-widest text-gray-400 py-3 ${i >= 3 ? 'text-right' : 'text-left'} ${i === 0 ? 'px-6' : 'px-4'} ${i === 4 ? 'pr-6' : ''}`}>
                                                        {h}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {tokens.map(tk => {
                                                const { date, time } = fmtDateTime(tk.issued_at);
                                                const expires        = fmtTimeUntil(tk.expires_at);
                                                const cfg            = ROLE_CONFIG[tk.role];
                                                const expiringSoon   = new Date(tk.expires_at).getTime() - Date.now() < filters.expiring_within_hours * 3_600_000;
                                                return (
                                                    <tr key={tk.token_id} className={`transition-colors ${expiringSoon ? 'bg-amber-50/30 hover:bg-amber-50/50' : 'hover:bg-gray-50/60'}`}>
                                                        <td className="px-6 py-3 whitespace-nowrap">
                                                            <p className="text-xs font-bold text-gray-700">{date}</p>
                                                            <p className="text-[10px] text-gray-400 font-mono">{time}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <p className="text-xs font-bold text-gray-700 whitespace-nowrap">{tk.user_name}</p>
                                                            <p className="text-[10px] text-gray-400">{tk.email}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md ${cfg.bg} ${cfg.text}`}>
                                                                {cfg.label}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right">
                                                            <span className={`text-xs font-bold ${expiringSoon ? 'text-amber-600' : 'text-gray-600'}`}>{expires}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <CopyUUID uuid={tk.token_id} />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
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

export default ActiveSessionReport;