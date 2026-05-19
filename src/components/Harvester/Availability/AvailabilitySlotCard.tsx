"use client";

import { HarvesterAvailability2 } from "@/types/harvester";
import { SlotBooking }           from "@/types/availability";
import { BookingStatus }         from "@/types/booking";
import {
  Calendar, Clock, Trash2, EyeOff, Eye,
  ArrowRight, Banknote, AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  slot:     HarvesterAvailability2;
  onDelete: () => void;
  onToggle: (active: boolean) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit",
  });
}
function slotDuration(sv: string, ev: string) {
  const hrs = (new Date(ev).getTime() - new Date(sv).getTime()) / 3_600_000;
  return `${hrs.toFixed(1)}h`;
}
function isMultiDay(sv: string, ev: string) {
  return new Date(sv).toDateString() !== new Date(ev).toDateString();
}

// ─── Booking status badge styles ──────────────────────────────────────────────

const BOOKING_STATUS_STYLES: Record<BookingStatus, { bg: string; text: string; label: string }> = {
  REQUESTED: { bg: "bg-amber-50", text: "text-amber-700", label: "Booking requested" },
  CONFIRMED: { bg: "bg-[#EAF3DE]", text: "text-[#27500A]", label: "Confirmed" },
  IN_PROGRESS: { bg: "bg-blue-50", text: "text-blue-700", label: "In progress" },
  COMPLETED: { bg: "bg-[#EAF3DE]", text: "text-[#173404]", label: "Completed" },
  REJECTED: { bg: "bg-red-50", text: "text-red-700", label: "Rejected" },
  CANCELLED_BY_FARMER: { bg: "bg-gray-100", text: "text-gray-500", label: "Cancelled" },
  CANCELLED_BY_OWNER: { bg: "bg-gray-100", text: "text-gray-500", label: "Cancelled by owner" },
  CANCELLATION_REQUESTED: {bg: "bg-amber-50", text: "text-amber-700", label: "Cancellation Requested"},
  CANCELLATION_APPROVED: {bg: "bg-[#EAF3DE]", text: "text-[#27500A]", label: "Cancellation Approved"}
};

// ─── Booking info strip ───────────────────────────────────────────────────────

const BookingStrip: React.FC<{ booking: SlotBooking }> = ({ booking }) => {
  const router  = useRouter();
  const style   = BOOKING_STATUS_STYLES[booking.booking_status];
  const bStart  = booking.booking_time_range[0].value;
  const bEnd    = booking.booking_time_range[1].value;

  return (
    <div className="mt-3 border border-gray-100 rounded-xl overflow-hidden">

      {/* Strip header */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-100">
        <div className="flex items-center gap-1.5">
          <AlertCircle size={11} className="text-gray-400" />
          <span className="text-[10px] font-medium text-gray-500 uppercase tracking-widest">
            Booking on this slot
          </span>
        </div>
        {/* Booking status badge */}
        <span className={`text-[9px] font-medium rounded-full px-2.5 py-0.5 ${style.bg} ${style.text}`}>
          {style.label}
        </span>
      </div>

      {/* Booking details */}
      <div className="px-3 py-2.5 space-y-1.5">

        {/* Booked time range */}
        <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
          <Clock size={10} className="text-gray-400 shrink-0" />
          <span>
            {fmtDate(bStart)} · {fmtTime(bStart)} – {fmtTime(bEnd)}
          </span>
        </div>

        {/* Cost */}
        <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
          <Banknote size={10} className="text-[#3B6D11] shrink-0" />
          <span>
            LKR{" "}
            {Number(booking.calculated_cost).toLocaleString("en-LK", {
              minimumFractionDigits: 2,
            })}
          </span>
        </div>

        {/* Ref */}
        <p className="text-[10px] text-gray-400">
          Ref: ...{booking.booking_id.slice(-6)}
        </p>
      </div>

      {/* See booking details button */}
      <div className="px-3 pb-3">
        <button
          onClick={() => router.push("/en/booking/mybookings")}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#EAF3DE] text-[#27500A] border border-[#C0DD97] text-xs font-medium hover:bg-[#C0DD97] transition-colors"
        >
          See booking details <ArrowRight size={11} />
        </button>
      </div>
    </div>
  );
};

// ─── Main card ────────────────────────────────────────────────────────────────

export const AvailabilitySlotCard: React.FC<Props> = ({
  slot, onDelete, onToggle,
}) => {
  const sv       = slot.availability_range[0].value;
  const ev       = slot.availability_range[1].value;
  const multi    = isMultiDay(sv, ev);
  const isActive = slot.active !== false;

  // First active booking on this slot (backend already filters cancelled/rejected)
  const booking  = slot.Bookings?.[0] ?? null;
  const isBooked = !!booking;

  return (
    <div className={`bg-white border rounded-2xl overflow-hidden shadow-sm transition-opacity ${
      isActive ? "border-gray-100" : "border-gray-100 opacity-60"
    }`}>

      {/* Card header */}
      <div className={`flex items-center justify-between px-4 py-2.5 ${
        isBooked ? "bg-amber-50" : "bg-[#EAF3DE]"
      }`}>
        <div className={`flex items-center gap-1.5 text-xs font-medium ${
          isBooked ? "text-amber-800" : "text-[#27500A]"
        }`}>
          <Calendar size={11} />
          {fmtDate(sv)}
          {multi && <> – {fmtDate(ev)}</>}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Booked indicator */}
          {isBooked && (
            <span className={`text-[9px] font-medium rounded-full px-2.5 py-0.5 ${
              BOOKING_STATUS_STYLES[booking.booking_status].bg
            } ${BOOKING_STATUS_STYLES[booking.booking_status].text}`}>
              {BOOKING_STATUS_STYLES[booking.booking_status].label}
            </span>
          )}
          {/* Active/inactive badge */}
          <span className={`text-[9px] font-medium rounded-full px-2.5 py-0.5 ${
            isActive
              ? "bg-[#3B6D11] text-[#EAF3DE]"
              : "bg-gray-200 text-gray-500"
          }`}>
            {isActive ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="p-4">

        {/* Time range */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-center">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Start</p>
            <p className="text-sm font-medium text-gray-900">{fmtTime(sv)}</p>
          </div>
          <div className="text-gray-300 text-lg">→</div>
          <div className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-center">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">End</p>
            <p className="text-sm font-medium text-gray-900">{fmtTime(ev)}</p>
          </div>
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="flex items-center gap-1 text-[10px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">
            <Clock size={9} />
            {slotDuration(sv, ev)}
          </span>
          {multi && (
            <span className="flex items-center gap-1 text-[10px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">
              <Calendar size={9} /> Multi-day
            </span>
          )}
          <span className="text-[10px] text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">
            ID: ...{slot.availability_id.slice(-6)}
          </span>
        </div>

        {/* Booking info strip — only shown when a booking exists */}
        {booking && <BookingStrip booking={booking} />}

        {/* Action buttons */}
        <div className={`grid gap-2 ${booking ? "mt-3" : ""}`}
          style={{ gridTemplateColumns: "1fr 1fr" }}
        >
          <button
            onClick={() => onToggle(!isActive)}
            disabled={isBooked && isActive} // can't disable a slot with an active booking
            title={isBooked && isActive ? "Cannot disable — slot has an active booking" : undefined}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              isActive
                ? "bg-amber-50 text-amber-800 border-amber-100 hover:bg-amber-100"
                : "bg-[#EAF3DE] text-[#27500A] border-[#C0DD97] hover:bg-[#C0DD97]"
            }`}
          >
            {isActive
              ? <><EyeOff size={12} /> Disable</>
              : <><Eye size={12} /> Enable</>}
          </button>

          <button
            onClick={onDelete}
            disabled={isBooked} // can't delete a slot with an active booking
            title={isBooked ? "Cannot delete — slot has an active booking" : undefined}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium bg-red-50 text-red-800 border border-red-100 hover:bg-red-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>

        {/* Explain why buttons are disabled */}
        {isBooked && (
          <p className="text-[10px] text-amber-600 text-center mt-2">
            Actions disabled — this slot has an active booking
          </p>
        )}

      </div>
    </div>
  );
};