// ─── Enums ────────────────────────────────────────────────────────────────────

export type BookingStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED_BY_FARMER'
  | 'CANCELLED_BY_OWNER';

export type ReportPeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';

// ─── API response shapes ──────────────────────────────────────────────────────

export interface BookingVolumeRow {
    period:         string;        // ISO timestamp from DATE_TRUNC
    booking_status: BookingStatus;
    booking_count:  string;        // Postgres returns numerics as strings
    total_cost:     string;
    avg_cost:       string;
}

export interface BookingVolumeSummary {
    total_bookings:        string;
    unique_farmers:        string;
    unique_harvesters:     string;
    total_revenue:         string;
    avg_cost:              string;
    // Per-status counts returned by the controller
    completed:             string;
    confirmed:             string;
    requested:             string;
    rejected:              string;
    cancelled_by_farmer:   string;
    cancelled_by_owner:    string;
    in_progress:           string;
}

export interface BookingVolumeResponse {
    report:      string;
    period_used: ReportPeriod;
    filters:     BookingVolumeFilters;
    summary:     BookingVolumeSummary;
    data:        BookingVolumeRow[];
}

// ─── Filter state ─────────────────────────────────────────────────────────────

export interface BookingVolumeFilters {
    start_date:     string;
    end_date:       string;
    period:         ReportPeriod;
    booking_status: BookingStatus | '';
    harvester_id:   string;
    farmer_id:      string;
}

// ─── Chart pivot shape ────────────────────────────────────────────────────────

export interface ChartDataPoin {
    label:              string;   // Formatted period label for X-axis
    rawPeriod:          string;   // Original ISO string for sorting
    REQUESTED:          number;
    CONFIRMED:          number;
    REJECTED:           number;
    CANCELLED_BY_FARMER: number;
    CANCELLED_BY_OWNER:  number;
    IN_PROGRESS:        number;
    COMPLETED:          number;
    total:              number;
}

export interface ChartDataPoint {
  label:    string;
  rawPeriod: string;
  total:    number;
  // Explicit status fields
  REQUESTED:           number;
  CONFIRMED:           number;
  IN_PROGRESS:         number;
  COMPLETED:           number;
  REJECTED:            number;
  CANCELLED_BY_FARMER: number;
  CANCELLED_BY_OWNER:  number;
  // Index signature — allows dynamic key access without casting
  [key: string]: number | string;
}