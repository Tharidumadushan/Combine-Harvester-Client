'use client';

import React, { useMemo } from 'react';
import {
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { RevenueSummaryRow, RevenueChartPoint, ReportPeriod } from './userRegistrations.types';

// ─── Colours ──────────────────────────────────────────────────────────────────

export const RATE_COLORS = {
    PER_AREA: '#059669',  // emerald-600
    PER_HOUR: '#0284c7',  // sky-600
    total:    '#6366f1',  // indigo-500  (line)
} as const;

const RATE_LABELS = {
    PER_AREA: 'Per Area (LKR)',
    PER_HOUR: 'Per Hour (LKR)',
    total:    'Total (LKR)',
};

// ─── Period label ─────────────────────────────────────────────────────────────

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

// ─── Currency compact formatter ───────────────────────────────────────────────

const fmtK = (v: number): string => {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000)     return `${(v / 1_000).toFixed(0)}K`;
    return String(v);
};

// ─── Pivot  raw rows → one object per period ──────────────────────────────────

const pivot = (rows: RevenueSummaryRow[], period: ReportPeriod): RevenueChartPoint[] => {
    const map = new Map<string, RevenueChartPoint>();

    rows.forEach(r => {
        if (!map.has(r.period)) {
            map.set(r.period, {
                label:     fmtPeriod(r.period, period),
                rawPeriod: r.period,
                PER_AREA:  0,
                PER_HOUR:  0,
                total:     0,
            });
        }
        const entry  = map.get(r.period)!;
        const amount = parseFloat(r.total_revenue) || 0;
        entry[r.rate_type] += amount;
        entry.total        += amount;
    });

    return Array.from(map.values()).sort(
        (a, b) => new Date(a.rawPeriod).getTime() - new Date(b.rawPeriod).getTime()
    );
};

// ─── Custom tooltip ───────────────────────────────────────────────────────────

// const CustomTooltip: React.FC<{ active?: boolean; payload?: any[]; label?: string }> = ({
//     active, payload, label,
// }) => {
//     if (!active || !payload?.length) return null;

//     return (
//         <div className="bg-white border border-gray-200 rounded-xl shadow-xl p-3 text-xs min-w-[180px]">
//             <p className="font-bold text-gray-700 mb-2 pb-2 border-b border-gray-100">{label}</p>
//             {payload.map((p: any) => (
//                 <div key={p.dataKey} className="flex items-center justify-between gap-6 py-0.5">
//                     <span className="flex items-center gap-1.5 text-gray-500">
//                         <span
//                             className="w-2 h-2 rounded-full"
//                             style={{ background: p.color || p.fill }}
//                         />
//                         {RATE_LABELS[p.dataKey as keyof typeof RATE_LABELS] ?? p.dataKey}
//                     </span>
//                     <span className="font-bold text-gray-800">
//                         {p.value > 0 ? `LKR ${p.value.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
//                     </span>
//                 </div>
//             ))}
//         </div>
//     );
// };

// ─── Component ────────────────────────────────────────────────────────────────

interface RevenueSummaryChartProps {
    data:        RevenueSummaryRow[];
    period:      ReportPeriod;
    showPerArea: boolean;
    showPerHour: boolean;
}

const RevenueSummaryChart: React.FC<RevenueSummaryChartProps> = ({
    data, period, showPerArea, showPerHour,
}) => {
    const chartData = useMemo(() => pivot(data, period), [data, period]);

    if (!chartData.length) return null;

    return (
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                    data={chartData}
                    margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                    barCategoryGap="32%"
                    barGap={4}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        tickFormatter={fmtK}
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                        width={52}
                    />
                    {/* <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f9fafb', radius: 4 }} /> */}
                    <Legend
                        wrapperStyle={{ fontSize: '11px', paddingTop: '16px' }}
                        formatter={(v: string) => RATE_LABELS[v as keyof typeof RATE_LABELS] ?? v}
                    />

                    {/* Bars — only shown when that rate type is in the data / filter */}
                    {showPerArea && (
                        <Bar
                            dataKey="PER_AREA"
                            fill={RATE_COLORS.PER_AREA}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={48}
                        />
                    )}
                    {showPerHour && (
                        <Bar
                            dataKey="PER_HOUR"
                            fill={RATE_COLORS.PER_HOUR}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={48}
                        />
                    )}

                    {/* Total line — always visible */}
                    <Line
                        type="monotone"
                        dataKey="total"
                        stroke={RATE_COLORS.total}
                        strokeWidth={2}
                        dot={{ r: 3, fill: RATE_COLORS.total, strokeWidth: 0 }}
                        activeDot={{ r: 5 }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
};

export default RevenueSummaryChart;