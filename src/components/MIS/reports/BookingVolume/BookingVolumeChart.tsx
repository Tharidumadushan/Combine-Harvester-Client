'use client';

import React, { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { BookingVolumeRow, ChartDataPoint, ReportPeriod } from './bookingVolume.types';

// ─── Status colour map (all 7 statuses) ──────────────────────────────────────
//   Lifecycle order: REQUESTED → CONFIRMED → IN_PROGRESS → COMPLETED
//   Negative outcomes: REJECTED, CANCELLED_BY_FARMER, CANCELLED_BY_OWNER

export const STATUS_COLORS: Record<string, string> = {
    REQUESTED:           '#f59e0b',  // amber-400    — awaiting action
    CONFIRMED:           '#3b82f6',  // blue-500     — accepted
    IN_PROGRESS:         '#8b5cf6',  // violet-500   — active job
    COMPLETED:           '#16a34a',  // green-600    — successful
    REJECTED:            '#ef4444',  // red-500      — declined by owner
    CANCELLED_BY_FARMER: '#f97316',  // orange-500   — farmer withdrew
    CANCELLED_BY_OWNER:  '#dc2626',  // red-700      — owner withdrew
};

export const STATUS_LABELS: Record<string, string> = {
    REQUESTED:           'Requested',
    CONFIRMED:           'Confirmed',
    IN_PROGRESS:         'In Progress',
    COMPLETED:           'Completed',
    REJECTED:            'Rejected',
    CANCELLED_BY_FARMER: 'Cancelled by Farmer',
    CANCELLED_BY_OWNER:  'Cancelled by Owner',
};

// Stack order — positive statuses first so the chart reads
// naturally from bottom to top through the lifecycle
const STACK_ORDER = [
    'REQUESTED',
    'CONFIRMED',
    'IN_PROGRESS',
    'COMPLETED',
    'REJECTED',
    'CANCELLED_BY_FARMER',
    'CANCELLED_BY_OWNER',
] as const;

// ─── Period label ─────────────────────────────────────────────────────────────

const fmtPeriod = (iso: string, period: ReportPeriod): string => {
    const d = new Date(iso);
    switch (period) {
        case 'day':     return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        case 'week':    return `W/e ${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`;
        case 'month':   return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        case 'quarter': return `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`;
        case 'year':    return String(d.getFullYear());
        default:        return iso;
    }
};

// ─── Pivot: raw rows → one object per period with all statuses as keys ────────
export interface PivotUserRegistration {
    label: string;
    rawPeriod: string;
    FARMER: number;
    HARVESTER_OWNER: number;
    ADMIN: number;
    total: number;
}

const pivotData = (rows: BookingVolumeRow[], period: ReportPeriod): ChartDataPoint[] => {
    const map = new Map<string, ChartDataPoint>();

    rows.forEach(row => {
        if (!map.has(row.period)) {
            map.set(row.period, {
                label:               fmtPeriod(row.period, period),
                rawPeriod:           row.period,
                REQUESTED:           0,
                CONFIRMED:           0,
                IN_PROGRESS:         0,
                COMPLETED:           0,
                REJECTED:            0,
                CANCELLED_BY_FARMER: 0,
                CANCELLED_BY_OWNER:  0,
                total:               0,
            });
        }
        const entry = map.get(row.period)!;
        const count = parseInt(row.booking_count, 10) || 0;
        //(entry as PivotUserRegistration)[row.booking_status] = ((entry as PivotUserRegistration)[row.booking_status] ?? 0) + count;
        entry.total += count;
    });

    return Array.from(map.values()).sort(
        (a, b) => new Date(a.rawPeriod).getTime() - new Date(b.rawPeriod).getTime()
    );
};

// ─── Custom tooltip ───────────────────────────────────────────────────────────
// interface PayloadItem {
//     value?: number;
//     dataKey: string;
//     fill?: string;
// }

// interface Pvalue {
//     value: number;
// }

// const CustomTooltip: React.FC<{ active?: boolean; payload?: PayloadItem[]; label?: string }> = ({
//     active, payload, label,
// }) => {
//     if (!active || !payload?.length) return null;

//     // Filter out zero-value entries to keep the tooltip clean
//     const nonZero = payload.filter(p => (p.value ?? 0) > 0);
//     const total   = nonZero.reduce((s: number, p: Pvalue) => s + (p.value || 0), 0);

//     return (
//         <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs min-w-[190px]">
//             <p className="font-bold text-gray-700 mb-2 pb-2 border-b border-gray-100">{label}</p>
//             {nonZero.map((p: PayloadItem) => (
//                 <div key={p.dataKey} className="flex items-center justify-between gap-4 py-0.5">
//                     <span className="flex items-center gap-1.5 text-gray-500">
//                         <span className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
//                         {STATUS_LABELS[p.dataKey] ?? p.dataKey}
//                     </span>
//                     <span className="font-bold text-gray-800">{p.value}</span>
//                 </div>
//             ))}
//             <div className="flex items-center justify-between gap-4 pt-2 mt-1 border-t border-gray-100">
//                 <span className="font-bold text-gray-500">Total</span>
//                 <span className="font-bold text-gray-800">{total}</span>
//             </div>
//         </div>
//     );
// };

// ─── Component ────────────────────────────────────────────────────────────────

interface BookingVolumeChartProps {
    data:   BookingVolumeRow[];
    period: ReportPeriod;
}

const BookingVolumeChart: React.FC<BookingVolumeChartProps> = ({ data, period }) => {
    const chartData = useMemo(() => pivotData(data, period), [data, period]);

    // Only render bars for statuses that actually appear in the data
    const activeStatuses = useMemo(() => {
        const present = new Set(data.map(r => r.booking_status));
        return STACK_ORDER.filter(s => present.has(s));
    }, [data]);

    if (!chartData.length) return null;

    return (
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={chartData}
                    margin={{ top: 4, right: 8, left: -8, bottom: 0 }}
                    barCategoryGap="30%"
                    barGap={2}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f0eb" vertical={false} />
                    <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                    />
                    {/* <Tooltip
                        content={<CustomTooltip />}
                        cursor={{ fill: '#f9fafb', radius: 4 }}
                    /> */}
                    <Legend
                        wrapperStyle={{ fontSize: '11px', paddingTop: '14px' }}
                        formatter={(v: string) => STATUS_LABELS[v] ?? v}
                    />

                    {activeStatuses.map((status, i) => (
                        <Bar
                            key={status}
                            dataKey={status}
                            stackId="bookings"
                            fill={STATUS_COLORS[status]}
                            // Only the topmost bar in the stack gets rounded corners
                            radius={i === activeStatuses.length - 1
                                ? [4, 4, 0, 0]
                                : [0, 0, 0, 0]
                            }
                            maxBarSize={56}
                        />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default BookingVolumeChart;