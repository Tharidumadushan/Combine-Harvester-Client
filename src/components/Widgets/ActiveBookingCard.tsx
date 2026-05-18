"use client";

import { BookingWidget, BookingStatus } from "@/types/booking";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/services/api";
import toast from "react-hot-toast";

// ─── Constants ────────────────────────────────────────────────────────────────

// Only these statuses represent "active" or upcoming bookings worth showing
const RELEVANT_STATUSES: BookingStatus[] = ["CONFIRMED", "IN_PROGRESS", "REQUESTED"];

// Max upcoming (non-today) bookings to display
const MAX_UPCOMING = 4;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function isToday(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString();
}

function humanStatus(status: BookingStatus) {
  return status.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

// ─── Status pill colours ──────────────────────────────────────────────────────
const STATUS_STYLES: Record<BookingStatus, string> = {
  CONFIRMED: "bg-[#EAF3DE] text-[#27500A]",
  IN_PROGRESS: "bg-blue-50 text-blue-700",
  REQUESTED: "bg-amber-50 text-amber-700",
  COMPLETED: "bg-[#EAF3DE] text-[#173404]",
  REJECTED: "bg-red-50 text-red-800",
  CANCELLED_BY_FARMER: "bg-gray-100 text-gray-500",
  CANCELLED_BY_OWNER: "bg-gray-100 text-gray-500",
  CANCELLATION_REQUESTED: "bg-amber-50 text-amber-700",
  CANCELLATION_APPROVED: "bg-[#EAF3DE] text-[#27500A]"
};

// ─── Sub-components ───────────────────────────────────────────────────────────

// Section divider label between "Today" and "Upcoming" groups
const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border-y border-gray-100">
    <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">
      {children}
    </span>
  </div>
);

// Animated pulse dot — used for "Today" and "Live" indicators
const PulseDot: React.FC<{ color?: string }> = ({ color = "bg-[#3B6D11]" }) => (
  <span className={`inline-block w-1.5 h-1.5 rounded-full ${color} animate-pulse`} />
);

// Single booking row
const BookingRow: React.FC<{ booking: BookingWidget; highlight: boolean }> = ({
  booking,
  highlight,
}) => {
  const sv = booking.booking_time_range[0].value;
  const ev = booking.booking_time_range[1].value;
  const isInProgress = booking.booking_status === "IN_PROGRESS";

  return (
    <div
      className={`px-4 py-3 border-b border-gray-100 last:border-b-0 transition-colors ${
        highlight ? "bg-[#EAF3DE]/20 border-l-[3px] border-l-[#3B6D11]" : ""
      }`}
    >
      {/* Top row: model name + status pill */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <p className="text-[13px] font-medium text-gray-900">
            {booking.Harvester.model_name}
          </p>
          {/* "Live" badge for in-progress today jobs */}
          {isInProgress && highlight && (
            <span className="inline-flex items-center gap-1 text-[9px] font-medium bg-[#EAF3DE] text-[#27500A] rounded-full px-2 py-0.5">
              <PulseDot /> Live
            </span>
          )}
        </div>
        <span
          className={`text-[9px] font-medium rounded-full px-2.5 py-0.5 ${
            STATUS_STYLES[booking.booking_status]
          }`}
        >
          {humanStatus(booking.booking_status)}
        </span>
      </div>

      {/* Date + time row */}
      <div className="flex items-center gap-3 mb-2">
        <span className="flex items-center gap-1 text-[11px] text-gray-400">
          <Calendar size={10} />
          {highlight ? (
            <span className="font-medium text-[#3B6D11]">Today</span>
          ) : (
            fmtDate(sv)
          )}
        </span>
        <span className="flex items-center gap-1 text-[11px] text-gray-400">
          <Clock size={10} />
          {fmtTime(sv)} – {fmtTime(ev)}
        </span>
      </div>

      {/* Footer: field name + cost */}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-[11px] text-gray-400">
          <MapPin size={10} />
          {booking.Field.field_name} · {booking.Field.calculated_area_acres} ac
        </span>
        <span className="text-[13px] font-medium text-[#3B6D11]">
          LKR{" "}
          {Number(booking.calculated_cost).toLocaleString("en-LK", {
            minimumFractionDigits: 0,
          })}
        </span>
      </div>
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────

const ActiveBookingCard: React.FC = () => {
  const [bookings, setBookings] = useState<BookingWidget[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await api.get<BookingWidget[]>("/bookings");
        setBookings(res.data);
      } catch {
        toast.error("Failed to load booking data");
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  // ── Filtering & sorting logic ───────────────────────────────────────────────

  // 1. Keep only actionable statuses, sort by start time ascending
  const relevant = bookings
    .filter((b) => RELEVANT_STATUSES.includes(b.booking_status))
    .sort(
      (a, b) =>
        new Date(a.booking_time_range[0].value).getTime() -
        new Date(b.booking_time_range[0].value).getTime()
    );

  // 2. Split into today vs upcoming
  const todayBookings     = relevant.filter((b) => isToday(b.booking_time_range[0].value));
  const upcomingBookings  = relevant
    .filter((b) => !isToday(b.booking_time_range[0].value))
    .slice(0, MAX_UPCOMING); // cap at 4

  const hasAny = todayBookings.length > 0 || upcomingBookings.length > 0;

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="bg-[#3B6D11] px-4 py-3">
          <div className="h-3 w-32 bg-white/20 rounded animate-pulse" />
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="px-4 py-3 border-b border-gray-100">
            <div className="h-3 w-40 bg-gray-200 rounded animate-pulse mb-2" />
            <div className="h-2.5 w-56 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 ">
        <h3 className="flex items-center gap-2  text-xs font-medium">
          <Calendar size={13} />
          Upcoming schedule
        </h3>
        <span className="text-[10px]  bg-white/18 border border-white/25 rounded-full px-2.5 py-0.5">
          {relevant.length} booking{relevant.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Content */}
      {!hasAny ? (
        // ── Empty state ──
        <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
          <div className="w-11 h-11 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mb-3">
            <Calendar size={18} className="text-gray-300" />
          </div>
          <p className="text-sm font-medium text-gray-600">No recent bookings</p>
          <p className="text-[11px] text-gray-400 mt-1">
            Confirmed jobs will appear here once scheduled.
          </p>
        </div>
      ) : (
        <>
          {/* Today's bookings — highlighted section */}
          {todayBookings.length > 0 && (
            <>
              <SectionLabel>
                <PulseDot /> &nbsp;Today ·{" "}
                {new Date().toLocaleDateString("en-GB", {
                  weekday: "long", day: "numeric", month: "short",
                })}
              </SectionLabel>
              {todayBookings.map((b) => (
                <BookingRow key={b.booking_id} booking={b} highlight={true} />
              ))}
            </>
          )}

          {/* Upcoming confirmed bookings — up to MAX_UPCOMING */}
          {upcomingBookings.length > 0 && (
            <>
              <SectionLabel>
                Upcoming · next {upcomingBookings.length} booking
                {upcomingBookings.length !== 1 ? "s" : ""}
              </SectionLabel>
              {upcomingBookings.map((b) => (
                <BookingRow key={b.booking_id} booking={b} highlight={false} />
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default ActiveBookingCard;