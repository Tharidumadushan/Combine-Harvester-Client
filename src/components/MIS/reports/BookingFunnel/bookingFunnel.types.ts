// ─── Shared status enum (matches bookingVolume.types.ts) ─────────────────────

export type BookingStatus =
    | 'REQUESTED'
    | 'CONFIRMED'
    | 'REJECTED'
    | 'CANCELLED_BY_FARMER'
    | 'CANCELLED_BY_OWNER'
    | 'IN_PROGRESS'
    | 'COMPLETED';

// ─── API response shapes ──────────────────────────────────────────────────────

export interface FunnelRow {
    status:     BookingStatus;
    count:      string;
    percentage: string;
    avg_cost:   string;
    total_cost: string;
}

export interface FunnelRates {
    request_to_confirm_rate:     number | null;
    confirm_to_complete_rate:    number | null;
    confirm_to_inprogress_rate:  number | null;
    inprogress_to_complete_rate: number | null;
    overall_completion_rate:     number | null;
    rejection_rate:              number | null;
    cancellation_rate:           number | null;   // combined both cancel types
    cancelled_by_farmer_rate:    number | null;
    cancelled_by_owner_rate:     number | null;
}

export interface FunnelResponse {
    report:  string;
    filters: FunnelFilters;
    rates:   FunnelRates;
    data:    FunnelRow[];
}

// ─── Filter state ─────────────────────────────────────────────────────────────

export interface FunnelFilters {
    start_date:   string;
    end_date:     string;
    harvester_id: string;
    farmer_id:    string;
}