"use client";

import { BookingWidget, BookingStatus } from "@/types/booking";
import { CheckCircle, XCircle, MapPin, Calendar, Tractor, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import api from "@/services/api";
import axios from "axios";
import toast from "react-hot-toast";

// ─── Reject reasons shown as chips in the bottom sheet ───────────────────────
const REJECT_REASONS = [
  "Schedule conflict",
  "Machine unavailable",
  "Location too far",
  "Field not suitable",
  "Pricing mismatch",
  "Other",
] as const;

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

// Human-readable "2h ago" / "3d ago" for the request timestamp
function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

// Duration between two ISO timestamps as "X.Xh"
function slotDuration(sv: string, ev: string) {
  const hrs = (new Date(ev).getTime() - new Date(sv).getTime()) / 3_600_000;
  return `${hrs.toFixed(1)}h`;
}

// ─── Reject sheet ─────────────────────────────────────────────────────────────

interface RejectSheetProps {
  bookingId: string;
  onClose: () => void;
  onConfirm: (bookingId: string, reason: string) => Promise<void>;
  isSubmitting: boolean;
}

const RejectSheet: React.FC<RejectSheetProps> = ({bookingId, onClose, onConfirm, isSubmitting,}) => {
  const [selected, setSelected] = useState<string>("");
  const [custom, setCustom]     = useState<string>("");
  const [error, setError]       = useState(false);

  const handleConfirm = async () => {
    const reason = selected || custom.trim();
    if (!reason) { setError(true); return; }
    await onConfirm(bookingId, reason);
  };

  return (
    // Backdrop — click outside to dismiss
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl p-5">

        {/* Sheet handle */}
        <div className="w-9 h-[3px] rounded-full bg-gray-200 mx-auto mb-4" />

        <p className="text-sm font-medium text-gray-900 mb-1">Reject this request?</p>
        <p className="text-xs text-gray-400 mb-4">
          Select a reason — the farmer will be notified.
        </p>

        {/* Pre-defined reason chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {REJECT_REASONS.map((reason) => (
            <button
              key={reason}
              type="button"
              onClick={() => { setSelected(reason); setError(false); }}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                selected === reason
                  ? "bg-red-50 border-red-200 text-red-800"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {reason}
            </button>
          ))}
        </div>

        {/* Free-text for additional context */}
        <textarea
          value={custom}
          onChange={(e) => { setCustom(e.target.value); setError(false); }}
          placeholder="Additional notes (optional)…"
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-red-200 outline-none resize-none min-h-[68px] mb-3 transition"
        />

        {error && (
          <p className="text-[11px] text-red-600 mb-3">
            Please select a reason to continue.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onClose}
            className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Keep request
          </button>
          <button
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-medium disabled:opacity-50 transition"
          >
            {isSubmitting ? "Rejecting…" : "Confirm reject"}
          </button>
        </div>

      </div>
    </div>
  );
};

// ─── Info tile used in the 3-column data grid ─────────────────────────────────

const InfoTile: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}> = ({ icon, label, value, sub }) => (
  <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5">
    <p className="flex items-center gap-1 text-[9px] text-gray-400 uppercase tracking-widest mb-1.5">
      {icon}{label}
    </p>
    <p className="text-xs font-medium text-gray-900 leading-tight">{value}</p>
    {sub && <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>}
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const HarvesterRequests: React.FC = () => {
  const [bookings, setBookings]             = useState<BookingWidget[]>([]);
  const [loading, setLoading]               = useState(true);

  // Which booking is currently being rejected (null = sheet closed)
  const [rejectingId, setRejectingId]       = useState<string | null>(null);
  const [isRejecting, setIsRejecting]       = useState(false);
  const [isAccepting, setIsAccepting]       = useState<string | null>(null); // holds booking_id

  // ── Fetch ───────────────────────────────────────────────────────────────────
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

  useEffect(() => { fetchBookings(); }, []);

  // ── Accept ──────────────────────────────────────────────────────────────────
  const handleAccept = async (bookingId: string) => {
    setIsAccepting(bookingId);
    try {
      await api.put(`/bookings/${bookingId}/accept`);
      toast.success("Booking accepted");
      await fetchBookings(); // refresh list
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Accept failed");
      } else {
        toast.error("Unexpected error");
      }
    } finally {
      setIsAccepting(null);
    }
  };

  // ── Reject with reason ──────────────────────────────────────────────────────
  // Endpoint TBD — function structure ready, just swap the URL when available
  const handleReject = async (bookingId: string, reason: string) => {
    setIsRejecting(true);
    try {
      await api.put(`/bookings/${bookingId}/reject`, { reason });
      toast.success("Booking rejected");
      setRejectingId(null);
      await fetchBookings();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Reject failed");
      } else {
        toast.error("Unexpected error");
      }
    } finally {
      setIsRejecting(false);
    }
  };

  // ── Filter: only REQUESTED status ──────────────────────────────────────────
  const pending = bookings
    .filter((b) => b.booking_status === "REQUESTED")
    .sort(
      // Most recently created first — owner sees newest requests at top
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="bg-[#3B6D11] px-4 py-3">
          <div className="h-3 w-36 bg-white/20 rounded animate-pulse" />
        </div>
        {[1, 2].map((i) => (
          <div key={i} className="p-4 border-b border-gray-100">
            <div className="h-3 w-32 bg-gray-200 rounded animate-pulse mb-3" />
            <div className="h-2.5 w-full bg-gray-100 rounded animate-pulse mb-2" />
            <div className="h-2.5 w-48 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
          <h3 className="flex items-center gap-2 text-[#EAF3DE] text-xs font-medium">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#EAF3DE" strokeWidth="2" strokeLinecap="round">
              <path d="M18 20V10M12 20V4M6 20v-6" />
            </svg>
            Booking requests
          </h3>
          <span className="text-[10px] text-[#EAF3DE] bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5">
            {pending.length} pending
          </span>
        </div>

        {/* Empty state */}
        {pending.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="w-11 h-11 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mb-3">
              <CheckCircle size={18} className="text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-600">No pending requests</p>
            <p className="text-[11px] text-gray-400 mt-1">
              New booking requests will appear here.
            </p>
          </div>
        ) : (
          // Request list
          <div className="divide-y divide-gray-100 max-h-[520px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#C0DD97] scrollbar-track-transparent">
            {pending.map((booking) => {
              const sv = booking.booking_time_range[0].value;
              const ev = booking.booking_time_range[1].value;
              const initials =  "F";
              const farmerName = "Farmer";
              const isBeingAccepted = isAccepting === booking.booking_id;

              return (
                <div key={booking.booking_id} className="p-4">

                  {/* Top: avatar + name + timestamp + ref */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#EAF3DE] flex items-center justify-center text-sm font-medium text-[#27500A] shrink-0">
                        {initials}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{farmerName}</p>
                        <p className="text-[10px] text-gray-400">
                          Requested {timeAgo(booking.created_at)}
                        </p>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400">
                      ...{booking.booking_id.slice(-6)}
                    </p>
                  </div>

                  {/* 3-column info grid */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <InfoTile
                      icon={<MapPin size={9} />}
                      label="Field"
                      value={booking.Field.field_name}
                      sub={`${booking.Field.calculated_area_acres} acres`}
                    />
                    <InfoTile
                      icon={<Calendar size={9} />}
                      label="Date"
                      value={fmtDate(sv)}
                      sub={`${fmtTime(sv)} – ${fmtTime(ev)}`}
                    />
                    <InfoTile
                      icon={<Tractor size={9} />}
                      label="Machine"
                      value={booking.Harvester.model_name}
                      sub={`${slotDuration(sv, ev)} · ${booking.Harvester.capacity} ac/hr`}
                    />
                  </div>

                  {/* Estimated cost strip */}
                  <div className="flex items-center justify-between bg-[#EAF3DE] rounded-xl px-3 py-2 mb-3">
                    <p className="text-xs font-medium text-[#27500A]">Estimated total</p>
                    <p className="text-sm font-medium text-[#27500A]">
                      LKR{" "}
                      {Number(booking.calculated_cost).toLocaleString("en-LK", {
                        minimumFractionDigits: 0,
                      })}
                    </p>
                  </div>

                  {/* Accept / Reject buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setRejectingId(booking.booking_id)}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-50 text-red-800 border border-red-100 text-xs font-medium hover:bg-red-100 transition-colors"
                    >
                      <XCircle size={13} /> Reject
                    </button>
                    <button
                      onClick={() => handleAccept(booking.booking_id)}
                      disabled={isBeingAccepted}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-xs font-medium hover:bg-[#2f5a0e] disabled:opacity-50 transition-colors"
                    >
                      <CheckCircle size={13} />
                      {isBeingAccepted ? "Accepting…" : "Accept"}
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reject sheet — rendered outside the card so it can overlay the full screen */}
      {rejectingId && (
        <RejectSheet
          bookingId={rejectingId}
          onClose={() => setRejectingId(null)}
          onConfirm={handleReject}
          isSubmitting={isRejecting}
        />
      )}
    </>
  );
};

export default HarvesterRequests;