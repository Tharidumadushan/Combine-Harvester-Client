'use client';

import React from 'react';
import { SlidersHorizontal, RotateCcw, Search } from 'lucide-react';
import { BookingVolumeFilters, BookingStatus, ReportPeriod } from './bookingVolume.types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface BookingVolumeFiltersProps {
    filters:  BookingVolumeFilters;
    loading:  boolean;
    onChange: (key: keyof BookingVolumeFilters, value: string) => void;
    onApply:  () => void;
    onReset:  () => void;
}

// ─── Options ──────────────────────────────────────────────────────────────────

const PERIOD_OPTIONS: { value: ReportPeriod; label: string }[] = [
    { value: 'day',     label: 'Daily'     },
    { value: 'week',    label: 'Weekly'    },
    { value: 'month',   label: 'Monthly'   },
    { value: 'quarter', label: 'Quarterly' },
    { value: 'year',    label: 'Yearly'    },
];

const STATUS_OPTIONS: { value: BookingStatus | ''; label: string }[] = [
    { value: '',                   label: 'All statuses'        },
    { value: 'REQUESTED',          label: 'Requested'           },
    { value: 'CONFIRMED',          label: 'Confirmed'           },
    { value: 'IN_PROGRESS',        label: 'In Progress'         },
    { value: 'COMPLETED',          label: 'Completed'           },
    { value: 'REJECTED',           label: 'Rejected'            },
    { value: 'CANCELLED_BY_FARMER', label: 'Cancelled by Farmer' },
    { value: 'CANCELLED_BY_OWNER', label: 'Cancelled by Owner'  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-aswenna-green/30 focus:border-aswenna-green ' +
    'transition placeholder-gray-300';

// ─── Component ────────────────────────────────────────────────────────────────

const BookingVolumeFiltersPanel: React.FC<BookingVolumeFiltersProps> = ({
    filters, loading, onChange, onApply, onReset,
}) => {
    const canRun = !loading && !!filters.start_date && !!filters.end_date;

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden print:hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 bg-gray-50/60">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                    <SlidersHorizontal size={14} className="text-aswenna-green" />
                    Filters
                </h2>
                <button
                    onClick={onReset}
                    className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition"
                >
                    <RotateCcw size={11} />
                    Reset
                </button>
            </div>

            <div
                className="p-5 space-y-4"
                onKeyDown={e => e.key === 'Enter' && canRun && onApply()}
            >
                <Field label="Start date" htmlFor="bv_start">
                    <input
                        id="bv_start"
                        type="date"
                        value={filters.start_date}
                        max={filters.end_date}
                        onChange={e => onChange('start_date', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                <Field label="End date" htmlFor="bv_end">
                    <input
                        id="bv_end"
                        type="date"
                        value={filters.end_date}
                        min={filters.start_date}
                        onChange={e => onChange('end_date', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                <Field label="Group by period" htmlFor="bv_period">
                    <select
                        id="bv_period"
                        value={filters.period}
                        onChange={e => onChange('period', e.target.value)}
                        className={inputCls}
                    >
                        {PERIOD_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </Field>

                <Field label="Booking status" htmlFor="bv_status">
                    <select
                        id="bv_status"
                        value={filters.booking_status}
                        onChange={e => onChange('booking_status', e.target.value)}
                        className={inputCls}
                    >
                        {STATUS_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </Field>

                <Field label="Harvester ID (optional)" htmlFor="bv_harvester">
                    <input
                        id="bv_harvester"
                        type="text"
                        placeholder="Paste UUID…"
                        value={filters.harvester_id}
                        onChange={e => onChange('harvester_id', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                <Field label="Farmer ID (optional)" htmlFor="bv_farmer">
                    <input
                        id="bv_farmer"
                        type="text"
                        placeholder="Paste UUID…"
                        value={filters.farmer_id}
                        onChange={e => onChange('farmer_id', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                <button
                    onClick={onApply}
                    disabled={!canRun}
                    className={`
                        w-full flex items-center justify-center gap-2
                        text-sm font-bold py-2.5 rounded-xl transition-all duration-200
                        ${canRun
                            ? 'bg-aswenna-green text-white hover:bg-aswenna-green/90 shadow-sm hover:shadow'
                            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                        }
                    `}
                >
                    {loading ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Loading…
                        </>
                    ) : (
                        <>
                            <Search size={15} />
                            Run Report
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default BookingVolumeFiltersPanel;