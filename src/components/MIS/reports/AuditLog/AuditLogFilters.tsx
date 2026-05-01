'use client';

import React from 'react';
import { SlidersHorizontal, RotateCcw, Search } from 'lucide-react';
import { AuditLogFilters, BookingStatus } from './auditLog.types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface AuditLogFiltersProps {
    filters:  AuditLogFilters;
    loading:  boolean;
    onChange: (key: keyof AuditLogFilters, value: string | number) => void;
    onApply:  () => void;
    onReset:  () => void;
}

// ─── Options ──────────────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: BookingStatus | ''; label: string }[] = [
    { value: '',                    label: 'All statuses'         },
    { value: 'REQUESTED',           label: 'Requested'            },
    { value: 'CONFIRMED',           label: 'Confirmed'            },
    { value: 'IN_PROGRESS',         label: 'In Progress'          },
    { value: 'COMPLETED',           label: 'Completed'            },
    { value: 'REJECTED',            label: 'Rejected'             },
    { value: 'CANCELLED_BY_FARMER', label: 'Cancelled by Farmer'  },
    { value: 'CANCELLED_BY_OWNER',  label: 'Cancelled by Owner'   },
];

const LIMIT_OPTIONS = [
    { value: 25,  label: '25 per page'  },
    { value: 50,  label: '50 per page'  },
    { value: 100, label: '100 per page' },
    { value: 200, label: '200 per page' },
];

// ─── Shared helpers ───────────────────────────────────────────────────────────

const inputCls =
    'w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 ' +
    'focus:outline-none focus:ring-2 focus:ring-aswenna-green/30 focus:border-aswenna-green ' +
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

// ─── Component ────────────────────────────────────────────────────────────────

const AuditLogFiltersPanel: React.FC<AuditLogFiltersProps> = ({
    filters, loading, onChange, onApply, onReset,
}) => {
    const canRun = !loading && !!filters.start_date && !!filters.end_date;

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden print:hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 bg-gray-50/60">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                    <SlidersHorizontal size={14} className="text-purple-500" />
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
                {/* Date range */}
                <Field label="Start date" htmlFor="al_start">
                    <input
                        id="al_start"
                        type="date"
                        value={filters.start_date}
                        max={filters.end_date}
                        onChange={e => onChange('start_date', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                <Field label="End date" htmlFor="al_end">
                    <input
                        id="al_end"
                        type="date"
                        value={filters.end_date}
                        min={filters.start_date}
                        onChange={e => onChange('end_date', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                {/* Status filter */}
                <Field label="Status changed to" htmlFor="al_status">
                    <select
                        id="al_status"
                        value={filters.status}
                        onChange={e => onChange('status', e.target.value)}
                        className={inputCls}
                    >
                        {STATUS_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </Field>

                {/* Changed by user ID */}
                <Field label="Changed by user ID" htmlFor="al_user">
                    <input
                        id="al_user"
                        type="text"
                        placeholder="Paste UUID…"
                        value={filters.changed_by_user_id}
                        onChange={e => onChange('changed_by_user_id', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                {/* Booking ID */}
                <Field label="Booking ID (single booking)" htmlFor="al_booking">
                    <input
                        id="al_booking"
                        type="text"
                        placeholder="Paste UUID…"
                        value={filters.booking_id}
                        onChange={e => onChange('booking_id', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                {/* Records per page */}
                <Field label="Records per page" htmlFor="al_limit">
                    <select
                        id="al_limit"
                        value={filters.limit}
                        onChange={e => onChange('limit', parseInt(e.target.value))}
                        className={inputCls}
                    >
                        {LIMIT_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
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

export default AuditLogFiltersPanel;