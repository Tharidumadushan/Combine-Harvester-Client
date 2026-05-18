import { BookingStatus } from "@/types/booking";

export const CANCEL_REASONS = [
  "Weather not suitable",
  "Equipment issue",
  "Scheduling conflict",
  "Found another service",
  "Field not ready",
  "Personal emergency",
] as const;

export const REQUEST_CANCEL_REASONS = [
  "Conflicting priorities",
  "Owner delayed response",
  "Budget constraints",
  "Field condition changed",
  "Already harvested",
  "Other",
] as const;

export const TIMELINE_FLOW: { key: BookingStatus; label: string }[] = [
  { key: "REQUESTED",   label: "Requested"   },
  { key: "CONFIRMED",   label: "Confirmed"   },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "COMPLETED",   label: "Completed"   },
];

export const CANCELLED_STATUSES: BookingStatus[] = [
  "CANCELLED_BY_FARMER",
  "CANCELLED_BY_OWNER",
];

export const TERMINAL_STATUSES: BookingStatus[] = [
  "REJECTED",
  "CANCELLED_BY_FARMER",
  "CANCELLED_BY_OWNER",
  "CANCELLATION_APPROVED",  // ← ADD — owner approved, booking is closed
  "COMPLETED",
];

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit",
  });
}