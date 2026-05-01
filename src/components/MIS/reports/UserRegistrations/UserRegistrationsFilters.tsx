'use client';

import React from 'react';
import { SlidersHorizontal, RotateCcw, Search } from 'lucide-react';
import { RevenueSummaryFilters, ReportPeriod, RateType } from './userRegistrations.types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface RevenueSummaryFiltersProps {
    filters:  RevenueSummaryFilters;
    loading:  boolean;
    onChange: (key: keyof RevenueSummaryFilters, value: string) => void;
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

const RATE_TYPE_OPTIONS: { value: RateType; label: string }[] = [
    { value: '',         label: 'All rate types' },
    { value: 'PER_AREA', label: 'Per Area'       },
    { value: 'PER_HOUR', label: 'Per Hour'       },
];

// ─── Field wrapper ────────────────────────────────────────────────────────────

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
    'focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-500 ' +
    'transition placeholder-gray-300';

// ─── Component ────────────────────────────────────────────────────────────────

const RevenueSummaryFiltersPanel: React.FC<RevenueSummaryFiltersProps> = ({
    filters, loading, onChange, onApply, onReset,
}) => {
    const canRun = !loading && !!filters.start_date && !!filters.end_date;

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden print:hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 bg-gray-50/60">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-aswenna-navy">
                    <SlidersHorizontal size={14} className="text-emerald-600" />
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

            <div className="p-5 space-y-4" onKeyDown={e => e.key === 'Enter' && canRun && onApply()}>

                {/* Date range */}
                <Field label="Start date" htmlFor="rev_start_date">
                    <input
                        id="rev_start_date"
                        type="date"
                        value={filters.start_date}
                        max={filters.end_date}
                        onChange={e => onChange('start_date', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                <Field label="End date" htmlFor="rev_end_date">
                    <input
                        id="rev_end_date"
                        type="date"
                        value={filters.end_date}
                        min={filters.start_date}
                        onChange={e => onChange('end_date', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                {/* Period */}
                <Field label="Group by period" htmlFor="rev_period">
                    <select
                        id="rev_period"
                        value={filters.period}
                        onChange={e => onChange('period', e.target.value)}
                        className={inputCls}
                    >
                        {PERIOD_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </Field>

                {/* Rate type */}
                <Field label="Rate type" htmlFor="rev_rate_type">
                    <select
                        id="rev_rate_type"
                        value={filters.rate_type}
                        onChange={e => onChange('rate_type', e.target.value)}
                        className={inputCls}
                    >
                        {RATE_TYPE_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </Field>

                {/* Harvester ID */}
                <Field label="Harvester ID (optional)" htmlFor="rev_harvester_id">
                    <input
                        id="rev_harvester_id"
                        type="text"
                        placeholder="Paste UUID…"
                        value={filters.harvester_id}
                        onChange={e => onChange('harvester_id', e.target.value)}
                        className={inputCls}
                    />
                </Field>

                {/* Run */}
                <button
                    onClick={onApply}
                    disabled={!canRun}
                    className={`
                        w-full flex items-center justify-center gap-2
                        text-sm font-bold py-2.5 rounded-xl transition-all duration-200
                        ${canRun
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm hover:shadow'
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

export default RevenueSummaryFiltersPanel;