// ─── Enums ────────────────────────────────────────────────────────────────────

export type ReportPeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';

// ─── API response shapes ──────────────────────────────────────────────────────

export interface FieldGrowthRow {
    period:               string;
    city:                 string;
    new_fields:           string;
    total_acres:          string;
    avg_field_size_acres: string;
    unique_farmers:       string;
}

export interface FieldGrowthSummary {
    total_fields_registered: string;
    total_acres_registered:  string;
    avg_field_size_acres:    string;
    smallest_field_acres:    string;
    largest_field_acres:     string;
    unique_farmers:          string;
    unique_cities:           string;
}

export interface TopCity {
    city:           string;
    field_count:    string;
    total_acres:    string;
    unique_farmers: string;
}

export interface FieldGrowthResponse {
    report:      string;
    period_used: ReportPeriod;
    filters:     FieldGrowthFilters;
    summary:     FieldGrowthSummary;
    top_cities:  TopCity[];
    data:        FieldGrowthRow[];
}

// ─── Filter state ─────────────────────────────────────────────────────────────

export interface FieldGrowthFilters {
    start_date: string;
    end_date:   string;
    period:     ReportPeriod;
    farmer_id:  string;
    city:       string;
}

// ─── Chart pivot shape ────────────────────────────────────────────────────────

export interface FieldChartPoint {
    label:      string;
    rawPeriod:  string;
    new_fields: number;
    total_acres: number;
}