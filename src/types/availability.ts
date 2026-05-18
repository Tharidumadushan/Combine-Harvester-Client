// types/availability.ts

import { BookingStatus } from "./booking";

export interface SlotBooking {
  booking_id:         string;
  booking_status:     BookingStatus;
  calculated_cost:    string;
  booking_time_range: [{ value: string }, { value: string }];
  farmer_id:          string;
  created_at:         string;
}

export interface SkippedSlot {
  proposed_start: string;
  proposed_end:   string;
  reason:         string;
}

export interface BulkSlotResponse {
  message:       string;
  created_count: number;
  skipped_count: number;
  created:       any[];
  skipped:       SkippedSlot[];
}