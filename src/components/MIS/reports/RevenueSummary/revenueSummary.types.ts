// ─── Enums ────────────────────────────────────────────────────────────────────

export type ReportPeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';
export type RateType     = 'PER_AREA' | 'PER_HOUR' | '';

// ─── API response shapes ──────────────────────────────────────────────────────

export interface RevenueSummaryRow {
    period:         string;   // ISO timestamp from DATE_TRUNC
    rate_type:      'PER_AREA' | 'PER_HOUR';
    booking_count:  string;
    total_revenue:  string;
    avg_cost:       string;
    min_cost:       string;
    max_cost:       string;
}

export interface RevenueSummary {
    total_completed_bookings: string;
    total_revenue:            string;
    avg_cost:                 string;
    min_cost:                 string;
    max_cost:                 string;
    unique_harvesters:        string;
    unique_farmers:           string;
    rate_types_used:          string;
}

export interface RevenueByRateType {
    rate_type:     'PER_AREA' | 'PER_HOUR';
    booking_count: string;
    total_revenue: string;
    revenue_pct:   string;
}

export interface RevenueSummaryResponse {
    report:       string;
    period_used:  ReportPeriod;
    filters:      RevenueSummaryFilters;
    summary:      RevenueSummary;
    by_rate_type: RevenueByRateType[];
    data:         RevenueSummaryRow[];
}

// ─── Filter state ─────────────────────────────────────────────────────────────

export interface RevenueSummaryFilters {
    start_date:   string;
    end_date:     string;
    period:       ReportPeriod;
    rate_type:    RateType;
    harvester_id: string;
}

// ─── Chart data ───────────────────────────────────────────────────────────────

export interface RevenueChartPoint {
    label:      string;
    rawPeriod:  string;
    PER_AREA:   number;
    PER_HOUR:   number;
    total:      number;
}