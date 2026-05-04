"use client";

import { BookingWidget, BookingStatus } from "@/types/booking";
import React from "react";
import toast from "react-hot-toast";
import api from "@/services/api";
import axios from "axios";
import { Calendar, MapPin, Tractor, Clock, Banknote, Ruler, Check, X, AlertCircle, Zap, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  booking: BookingWidget;
  onRefresh: () => Promise<void>;
}

// The canonical "happy path" flow shown on the timeline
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

interface StatusMeta {
  bg: string;
  textColor: string;
  message: string;
  icon: React.ReactNode;
}

function useStatusMeta(status: BookingStatus): StatusMeta {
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
      message: "Cancelled by you",
      icon: <X size={14} className="shrink-0" />,
    },
    CANCELLED_BY_OWNER: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "Cancelled by the harvester owner",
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

// ─── Timeline ────────────────────────────────────────────────────────────────

interface TimelineProps { status: BookingStatus; }

const BookingTimeline: React.FC<TimelineProps> = ({ status }) => {
  const isTerminal = status === "REJECTED" || CANCELLED_STATUSES.includes(status);
  const activeIdx = TIMELINE_FLOW.findIndex((s) => s.key === status);

  // For terminal states: show up to whichever flow step was reached, then a red end node
  const terminalLabel =
    status === "REJECTED" ? "Rejected" :
    status === "CANCELLED_BY_FARMER" ? "Cancelled (you)" : "Cancelled (owner)";

  // How far along the happy-path were we before the terminal?
  // REJECTED = never got past REQUESTED, cancellations can happen after CONFIRMED
  const reachedIdx =
    status === "REJECTED" ? 0 :
    status === "CANCELLED_BY_FARMER" || status === "CANCELLED_BY_OWNER" ? 1 : 0;

  const steps = isTerminal
    ? [
        ...TIMELINE_FLOW.slice(0, reachedIdx + 1),
        { key: status, label: terminalLabel } as typeof TIMELINE_FLOW[0],
      ]
    : TIMELINE_FLOW;

  return (
    <div className="flex items-start overflow-x-auto pb-1 mb-4 gap-0 scrollbar-none">
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1;
        const isTerminalNode = isTerminal && isLast;
        const done = !isTerminal && i < activeIdx;
        const active = !isTerminal && i === activeIdx;
        // For terminal flows, all nodes before the last are "done"
        const termDone = isTerminal && !isLast;

        return (
          <div key={step.key} className="flex items-start flex-1 min-w-[48px] relative">
            {/* Connector line — sits before the dot */}
            {i > 0 && (
              <div
                className={`absolute top-[10px] right-[calc(50%+11px)] left-0 h-[1.5px] ${
                  isTerminalNode ? "bg-red-300" :
                  (done || termDone) ? "bg-[#3B6D11]" : "bg-[#C0DD97]"
                }`}
              />
            )}
            <div className="flex flex-col items-center w-full gap-1 z-10">
              {/* Dot */}
              <div
                className={`w-[22px] h-[22px] rounded-full border-[1.5px] flex items-center justify-center transition-colors ${
                  isTerminalNode
                    ? "bg-red-50 border-red-300"
                    : (done || termDone)
                      ? "bg-[#3B6D11] border-[#3B6D11]"
                      : active
                        ? "bg-[#EAF3DE] border-[#3B6D11] border-2"
                        : "bg-white border-[#C0DD97]"
                }`}
              >
                {isTerminalNode
                  ? <X size={10} className="text-red-500" />
                  : (done || termDone)
                    ? <Check size={10} className="text-[#EAF3DE]" strokeWidth={3} />
                    : active
                      ? <div className="w-2 h-2 rounded-full bg-[#3B6D11]" />
                      : null}
              </div>
              {/* Label */}
              <span
                className={`text-[9px] font-medium text-center leading-tight whitespace-nowrap ${
                  isTerminalNode ? "text-red-600" :
                  active ? "text-[#3B6D11]" :
                  (done || termDone) ? "text-[#639922]" :
                  "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── Main Card ────────────────────────────────────────────────────────────────

const BookingCardHO: React.FC<Props> = ({ booking, onRefresh }) => {
  const router = useRouter();
  const sv = booking.booking_time_range[0].value;
  const ev = booking.booking_time_range[1].value;
  const isPending = booking.booking_status === "REQUESTED";
  const meta = useStatusMeta(booking.booking_status);

  const handleReject = async () => {
    try {
      await api.put(`/bookings/${booking.booking_id}/reject`);
      toast.success("Booking rejected");
      onRefresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Reject failed");
      } else {
        toast.error("Unexpected error");
      }
    }
  };

  const handleAccept = async () => {
    try {
      await api.put(`/bookings/${booking.booking_id}/accept`);
      toast.success("Booking accepted");
      onRefresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Accept failed");
      } else {
        toast.error("Unexpected error");
      }
    }
  };

  const infoTiles = [
    {
      icon: <MapPin size={11} />,
      label: "Field",
      value: booking.Field?.field_name,
      sub: `${booking.Field?.calculated_area_acres} acres`,
    },
    {
      icon: <Tractor size={11} />,
      label: "Harvester",
      value: booking.Harvester?.model_name,
      sub: `${booking.Harvester?.capacity} ac/hr`,
    },
    {
      icon: <Calendar size={11} />,
      label: "Date",
      value: fmtDate(sv),
      sub: null,
    },
    {
      icon: <Clock size={11} />,
      label: "Time slot",
      value: `${fmtTime(sv)} – ${fmtTime(ev)}`,
      sub: null,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
        <div>
          <p className="text-[11px] font-medium text-[#EAF3DE]">
            {booking.booking_status.replace(/_/g, " ")}
          </p>
          <p className="text-[10px] text-[#EAF3DE]/55 mt-0.5">
            Ref: ...{booking.booking_id.slice(-6)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-serif text-lg text-[#EAF3DE] leading-tight">
            LKR {Number(booking.calculated_cost).toLocaleString("en-LK", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-[#EAF3DE]/55 mt-0.5">Estimated total</p>
        </div>
      </div>

      <div className="p-4">

        {/* Timeline */}
        <BookingTimeline status={booking.booking_status} />

        {/* Status banner */}
        <div className={`flex items-center gap-2 text-xs font-medium rounded-xl px-3 py-2 mb-4 ${meta.bg} ${meta.textColor}`}>
          {meta.icon}
          {meta.message}
        </div>

        {/* Info grid */}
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

        {/* Accept / Reject — only when REQUESTED */}
        {isPending && (
          <div className="grid grid-cols-2 gap-2 mb-2">
            <button
              onClick={handleReject}
              className="py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-800 border border-red-100 hover:bg-red-100 transition-colors"
            >
              Reject
            </button>
            <button
              onClick={handleAccept}
              className="py-2.5 rounded-xl text-sm font-medium bg-[#3B6D11] text-[#EAF3DE] hover:bg-[#2f5a0e] transition-colors"
            >
              Accept
            </button>
          </div>
        )}

        {/* View detailss */}
        <button
          onClick={() => router.push(`/en/booking/bookingdetails/${booking.booking_id}`)}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors"
        >
          View booking details
        </button>

      </div>
    </div>
  );
};

export default BookingCardHO;