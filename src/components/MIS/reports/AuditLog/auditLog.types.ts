// ─── Shared status enum ───────────────────────────────────────────────────────

export type BookingStatus =
    | 'REQUESTED'
    | 'CONFIRMED'
    | 'REJECTED'
    | 'CANCELLED_BY_FARMER'
    | 'CANCELLED_BY_OWNER'
    | 'IN_PROGRESS'
    | 'COMPLETED';

export type UserRole = 'FARMER' | 'HARVESTER_OWNER' | 'ADMIN';

// ─── API response shapes ──────────────────────────────────────────────────────

export interface AuditLogRow {
    history_id:             string;
    change_time:            string;   // ISO timestamp
    booking_id:             string;
    new_status:             BookingStatus;
    changed_by_user_id:     string | null;
    changed_by_email:       string | null;
    changed_by_name:        string | null;
    changed_by_role:        UserRole | null;
    current_booking_status: BookingStatus | null;
    farmer_id:              string | null;
    harvester_id:           string | null;
}

export interface AuditSummaryByStatus {
    status:                   BookingStatus;
    change_count:             string;
    unique_bookings_affected: string;
}

export interface AuditPagination {
    page:          number;
    limit:         number;
    total_records: number;
    total_pages:   number;
}

export interface AuditLogResponse {
    report:            string;
    filters:           AuditLogFilters;
    pagination:        AuditPagination;
    summary_by_status: AuditSummaryByStatus[];
    data:              AuditLogRow[];
}

// ─── Filter state ─────────────────────────────────────────────────────────────

export interface AuditLogFilters {
    start_date:         string;
    end_date:           string;
    status:             BookingStatus | '';
    changed_by_user_id: string;
    booking_id:         string;
    page:               number;
    limit:              number;
}