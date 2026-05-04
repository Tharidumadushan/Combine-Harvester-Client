"use client";

import { BookingWidget, BookingStatus } from "@/types/booking";
import React, { useState } from "react";
import api from "@/services/api";
import toast from "react-hot-toast";
import axios from "axios";
import {
  Calendar, MapPin, Tractor, Clock,
  AlertCircle, CheckCircle2, X, Zap, Check,
} from "lucide-react";
import { useRouter } from 'next/navigation';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  booking: BookingWidget;
  onRefresh: () => Promise<void>;
}

// Sheet mode: "cancel" = immediate cancel (REQUESTED), "request" = request cancel (CONFIRMED)
type SheetMode = "cancel" | "request";

// ─── Constants ────────────────────────────────────────────────────────────────

// Pre-defined reasons shown as chips for each sheet mode
const CANCEL_REASONS = [
  "Weather not suitable",
  "Equipment issue",
  "Scheduling conflict",
  "Found another service",
  "Field not ready",
  "Personal emergency",
] as const;

const REQUEST_CANCEL_REASONS = [
  "Conflicting priorities",
  "Owner delayed response",
  "Budget constraints",
  "Field condition changed",
  "Already harvested",
  "Other",
] as const;

// The four main flow steps for the timeline happy-path
const TIMELINE_FLOW: { key: BookingStatus; label: string }[] = [
  { key: "REQUESTED",   label: "Requested"   },
  { key: "CONFIRMED",   label: "Confirmed"   },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "COMPLETED",   label: "Completed"   },
];

const CANCELLED_STATUSES: BookingStatus[] = [
  "CANCELLED_BY_FARMER",
  "CANCELLED_BY_OWNER",
];

// ─── Helper: format ISO to local date / time strings ─────────────────────────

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

// ─── Status meta: banner colour, message and icon per status ─────────────────

interface StatusMeta {
  bg: string;
  textColor: string;
  message: string;
  icon: React.ReactNode;
}

function getStatusMeta(status: BookingStatus): StatusMeta {
  const map: Record<BookingStatus, StatusMeta> = {
    REQUESTED: {
      bg: "bg-amber-50", textColor: "text-amber-800",
      message: "Awaiting owner approval",
      icon: <AlertCircle size={14} className="shrink-0" />,
    },
    CONFIRMED: {
      bg: "bg-[#EAF3DE]", textColor: "text-[#27500A]",
      message: "Booking confirmed — harvester is scheduled",
      icon: <CheckCircle2 size={14} className="shrink-0" />,
    },
    REJECTED: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "This booking was rejected by the owner",
      icon: <X size={14} className="shrink-0" />,
    },
    CANCELLED_BY_FARMER: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "You cancelled this booking",
      icon: <X size={14} className="shrink-0" />,
    },
    CANCELLED_BY_OWNER: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "The owner cancelled this booking",
      icon: <X size={14} className="shrink-0" />,
    },
    IN_PROGRESS: {
      bg: "bg-blue-50", textColor: "text-blue-800",
      message: "Harvest is currently in progress",
      icon: <Zap size={14} className="shrink-0" />,
    },
    COMPLETED: {
      bg: "bg-[#EAF3DE]", textColor: "text-[#173404]",
      message: "Harvest completed successfully",
      icon: <Check size={14} className="shrink-0" />,
    },
  };
  return map[status];
}

// ─── Timeline sub-component ───────────────────────────────────────────────────

const BookingTimeline: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const isTerminal =
    status === "REJECTED" || CANCELLED_STATUSES.includes(status);
  const activeIdx = TIMELINE_FLOW.findIndex((s) => s.key === status);

  // Build which nodes to show — terminal flows collapse into a shorter list
  const terminalLabel =
    status === "REJECTED" ? "Rejected" :
    status === "CANCELLED_BY_FARMER" ? "Cancelled (you)" : "Cancelled (owner)";

  // For cancellations after CONFIRMED we show 3 nodes; REJECTED = 2 nodes
  const reachedIdx =
    status === "CANCELLED_BY_FARMER" || status === "CANCELLED_BY_OWNER" ? 1 : 0;

  const steps = isTerminal
    ? [
        ...TIMELINE_FLOW.slice(0, reachedIdx + 1),
        { key: status, label: terminalLabel } as typeof TIMELINE_FLOW[0],
      ]
    : TIMELINE_FLOW;

  return (
    <div className="flex items-start overflow-x-auto pb-1 mb-4 scrollbar-none">
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1;
        const isTerminalNode = isTerminal && isLast;
        const done = !isTerminal && i < activeIdx;
        const active = !isTerminal && i === activeIdx;
        // In a terminal flow every node before the last is "done"
        const termDone = isTerminal && !isLast;

        return (
          <div key={step.key} className="flex items-start flex-1 min-w-[48px] relative">
            {/* Connector line drawn before each node except the first */}
            {i > 0 && (
              <div className={`absolute top-[10px] right-[calc(50%+11px)] left-0 h-[1.5px] ${
                isTerminalNode ? "bg-red-300" :
                (done || termDone) ? "bg-[#3B6D11]" : "bg-[#C0DD97]"
              }`} />
            )}
            <div className="flex flex-col items-center w-full gap-1 z-10">
              {/* Status dot */}
              <div className={`w-[22px] h-[22px] rounded-full border-[1.5px] flex items-center justify-center transition-colors ${
                isTerminalNode
                  ? "bg-red-50 border-red-300"
                  : (done || termDone)
                    ? "bg-[#3B6D11] border-[#3B6D11]"
                    : active
                      ? "bg-[#EAF3DE] border-[#3B6D11] border-2"
                      : "bg-white border-[#C0DD97]"
              }`}>
                {isTerminalNode && <X size={10} className="text-red-500" />}
                {(done || termDone) && <Check size={10} className="text-[#EAF3DE]" strokeWidth={3} />}
                {active && !done && <div className="w-2 h-2 rounded-full bg-[#3B6D11]" />}
              </div>
              {/* Step label */}
              <span className={`text-[9px] font-medium text-center leading-tight whitespace-nowrap ${
                isTerminalNode ? "text-red-600" :
                active ? "text-[#3B6D11]" :
                (done || termDone) ? "text-[#639922]" :
                "text-gray-400"
              }`}>
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── Cancel reason bottom sheet ───────────────────────────────────────────────

interface CancelSheetProps {
  mode: SheetMode;
  onClose: () => void;
  onSubmit: (reason: string) => Promise<void>;
  isSubmitting: boolean;
}

const CancelSheet: React.FC<CancelSheetProps> = ({mode, onClose, onSubmit, isSubmitting,}) => {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [customReason, setCustomReason] = useState<string>("");
  const [error, setError] = useState(false);

  const isCancel = mode === "cancel";
  const reasons = isCancel ? CANCEL_REASONS : REQUEST_CANCEL_REASONS;

  const handleSubmit = async () => {
    // At least one of: chip reason or free-text must be provided
    const finalReason = selectedReason || customReason.trim();
    if (!finalReason) { setError(true); return; }
    await onSubmit(finalReason);
  };

  return (
    // Full-screen overlay — stops click events reaching the card behind
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl p-5 max-h-[90vh] overflow-y-auto">

        {/* Sheet handle */}
        <div className="w-9 h-[3px] rounded-full bg-gray-200 mx-auto mb-4" />

        {/* Title */}
        <p className="text-sm font-medium text-gray-900 mb-1">
          {isCancel ? "Cancel booking" : "Request cancellation"}
        </p>
        <p className="text-xs text-gray-400 mb-4">
          {isCancel
            ? "Why do you want to cancel? Select a reason below."
            : "Your booking is confirmed. The owner will review your cancellation request."}
        </p>

        {/* Pre-defined reason chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {reasons.map((reason) => (
            <button
              key={reason}
              type="button"
              onClick={() => { setSelectedReason(reason); setError(false); }}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                selectedReason === reason
                  ? "bg-[#EAF3DE] border-[#3B6D11] text-[#27500A]"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {reason}
            </button>
          ))}
        </div>

        {/* Free-text box for additional detail */}
        <textarea
          value={customReason}
          onChange={(e) => { setCustomReason(e.target.value); setError(false); }}
          placeholder="Add more details (optional)..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11] focus:border-transparent outline-none resize-none min-h-[72px] mb-3 transition"
        />

        {/* Validation error */}
        {error && (
          <p className="text-[11px] text-red-600 mb-3">
            Please select a reason or type one to continue.
          </p>
        )}

        {/* Sheet action buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onClose}
            className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Keep booking
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`py-2.5 rounded-xl text-sm font-medium text-white transition disabled:opacity-50 ${
              isCancel ? "bg-red-700 hover:bg-red-800" : "bg-amber-700 hover:bg-amber-800"
            }`}
          >
            {isSubmitting
              ? "Sending..."
              : isCancel ? "Cancel booking" : "Send request"}
          </button>
        </div>

      </div>
    </div>
  );
};

// ─── Main Card ────────────────────────────────────────────────────────────────

const BookingCardFM: React.FC<Props> = ({ booking, onRefresh }) => {
  const router = useRouter();

  // Controls whether the cancel/request-cancel bottom sheet is open
  const [sheetOpen, setSheetOpen] = useState(false);
  // Determines which copy and reasons the sheet displays
  const [sheetMode, setSheetMode] = useState<SheetMode>("cancel");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sv = booking.booking_time_range[0].value;
  const ev = booking.booking_time_range[1].value;
  const meta = getStatusMeta(booking.booking_status);

  // ── Action handlers ────────────────────────────────────────────────────────

  // Opens the sheet in the correct mode based on current status
  const openCancelSheet = (mode: SheetMode) => {
    setSheetMode(mode);
    setSheetOpen(true);
  };

  // REQUESTED → immediate cancel, CONFIRMED → sends cancellation request to owner
  const handleCancelSubmit = async (reason: string) => {
    setIsSubmitting(true);
    try {
      if (sheetMode === "cancel") {
        // Farmer directly cancels a REQUESTED booking
        await api.put(`/bookings/${booking.booking_id}/cancel`, { reason });
        toast.success("Booking cancelled successfully.");
      } else {
        // Sends a cancellation request to the owner for a CONFIRMED booking
        await api.put(`/bookings/${booking.booking_id}/request-cancel`, { reason });
        toast.success("Cancellation request sent to owner.");
      }
      setSheetOpen(false);
      await onRefresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Action failed.");
      } else {
        toast.error("Unexpected error. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Farmer confirms the harvest is done while status is IN_PROGRESS
  const handleMarkComplete = async () => {
    try {
      await api.put(`/bookings/${booking.booking_id}/complete`);
      toast.success("Booking marked as completed.");
      await onRefresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Could not mark as complete.");
      } else {
        toast.error("Unexpected error.");
      }
    }
  };

  // Info tiles shown in the 2-column grid
  const infoTiles = [
    {
      icon: <Tractor size={11} />, label: "Harvester",
      value: booking.Harvester?.model_name,
      sub: `${booking.Harvester?.capacity} ac/hr`,
    },
    {
      icon: <MapPin size={11} />, label: "Field",
      value: booking.Field?.field_name,
      sub: `${booking.Field?.calculated_area_acres} acres`,
    },
    {
      icon: <Calendar size={11} />, label: "Date",
      value: fmtDate(sv), sub: null,
    },
    {
      icon: <Clock size={11} />, label: "Time slot",
      value: `${fmtTime(sv)} – ${fmtTime(ev)}`, sub: null,
    },
  ];

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

        {/* ── Header strip ──────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
          <div>
            {/* Status label — replaces underscores with spaces for readability */}
            <p className="text-[11px] font-medium text-[#EAF3DE]">
              {booking.booking_status.replace(/_/g, " ")}
            </p>
            <p className="text-[10px] text-[#EAF3DE]/55 mt-0.5">
              Ref: ...{booking.booking_id.slice(-6)}
            </p>
          </div>
          <div className="text-right">
            {/* Estimated cost — toLocaleString ensures proper LKR formatting */}
            <p className="font-serif text-lg text-[#EAF3DE] leading-tight">
              LKR{" "}
              {Number(booking.calculated_cost).toLocaleString("en-LK", {
                minimumFractionDigits: 2,
              })}
            </p>
            <p className="text-[10px] text-[#EAF3DE]/55 mt-0.5">Estimated total</p>
          </div>
        </div>

        <div className="p-4">

          {/* ── Status timeline ──────────────────────────────────────────────── */}
          <BookingTimeline status={booking.booking_status} />

          {/* ── Status banner — contextual message below the timeline ────────── */}
          <div className={`flex items-center gap-2 text-xs font-medium rounded-xl px-3 py-2 mb-4 ${meta.bg} ${meta.textColor}`}>
            {meta.icon}
            {meta.message}
          </div>

          {/* ── Info grid ────────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            {infoTiles.map((tile) => (
              <div
                key={tile.label}
                className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5"
              >
                <p className="flex items-center gap-1 text-[10px] text-gray-400 uppercase tracking-widest mb-1">
                  {tile.icon}
                  {tile.label}
                </p>
                <p className="text-xs font-medium text-gray-900">{tile.value}</p>
                {tile.sub && (
                  <p className="text-[11px] text-gray-400 mt-0.5">{tile.sub}</p>
                )}
              </div>
            ))}
          </div>

          {/* ── Action buttons ───────────────────────────────────────────────── */}
          {/*
           * REQUESTED  → direct cancel (no owner needed)
           * CONFIRMED  → request cancellation (owner must approve)
           * IN_PROGRESS → farmer can mark as completed
           * All other statuses → no destructive actions available
           */}

          {booking.booking_status === "REQUESTED" && (
            <button
              onClick={() => openCancelSheet("cancel")}
              className="w-full py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-800 border border-red-100 hover:bg-red-100 transition-colors mb-2"
            >
              Cancel booking
            </button>
          )}

          {booking.booking_status === "CONFIRMED" && (
            <button
              onClick={() => openCancelSheet("request")}
              className="w-full py-2.5 rounded-xl text-sm font-medium bg-amber-50 text-amber-800 border border-amber-100 hover:bg-amber-100 transition-colors mb-2"
            >
              Request cancellation
            </button>
          )}

          {booking.booking_status === "IN_PROGRESS" && (
            <button
              onClick={handleMarkComplete}
              className="w-full py-2.5 rounded-xl text-sm font-medium bg-[#3B6D11] text-[#EAF3DE] hover:bg-[#2f5a0e] transition-colors mb-2"
            >
              Mark as completed
            </button>
          )}

          {/* Always visible: navigate to full booking details page */}
          {/* <button
            onClick={() =>
              router.push(`/en/booking/bookingdetails/${booking.booking_id}`)
            }
            className="w-full py-2.5 rounded-xl text-sm font-medium bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors"
          >
            View booking details
          </button> */}

        </div>
      </div>

      {/* ── Cancellation reason bottom sheet ──────────────────────────────────
       * Rendered outside the card div so it can overlay the full screen.
       * Only mounts when open to avoid stale state between opens.
       */}
      {sheetOpen && (
        <CancelSheet
          mode={sheetMode}
          onClose={() => setSheetOpen(false)}
          onSubmit={handleCancelSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
};

export default BookingCardFM;