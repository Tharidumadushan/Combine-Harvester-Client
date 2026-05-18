"use client";

import React, { useState } from "react";
import { BookingWidget } from "@/types/booking";
import api from "@/services/api";
import toast from "react-hot-toast";
import axios from "axios";

import BookingTimeline from "./BookingTimeline";
import BookingStatusBanner from "./BookingStatusBanner";
import BookingInfoGrid from "./BookingInfoGrid";
import BookingActions from "./BookingActions";
import CancelSheet from "./CancelSheet";
import CompleteConfirmSheet from "./CompleteConfirmSheet";
import { SheetMode } from "./CancelSheet";

interface Props {
  booking: BookingWidget;
  onRefresh: () => Promise<void>;
}

const BookingCardFM: React.FC<Props> = ({ booking, onRefresh }) => {
  const [cancelSheetOpen, setCancelSheetOpen] = useState(false);
  const [completeSheetOpen, setCompleteSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<SheetMode>("cancel");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Open cancel sheet in the right mode ─────────────────────────────────
  const openCancelSheet = (mode: SheetMode) => {
    setSheetMode(mode);
    setCancelSheetOpen(true);
  };

  // ── Farmer cancels (REQUESTED) or requests cancellation (CONFIRMED) ─────
  const handleCancelSubmit = async (reason: string) => {
    setIsSubmitting(true);
    try {
      if (sheetMode === "cancel") {
        // REQUESTED → direct cancel
        await api.put(`/bookings/${booking.booking_id}/cancel`, { reason });
        toast.success("Booking cancelled successfully.");

      } else if (sheetMode === "request") {
        // CONFIRMED → send cancellation request to owner
        await api.post(`/bookings/${booking.booking_id}/request-cancellation`, { reason });
        toast.success("Cancellation request sent to owner.");

      } else if (sheetMode === "withdraw") {
        // CANCELLATION_REQUESTED → farmer withdraws their own request
        await api.patch(`/bookings/${booking.booking_id}/withdraw-cancel-request`, { reason });
        toast.success("Cancellation request withdrawn. Booking is confirmed again.");
      }

      setCancelSheetOpen(false);
      await onRefresh();
    } catch (err: unknown) {
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Action failed."
          : "Unexpected error. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Farmer confirms work is done ─────────────────────────────────────────
  const handleMarkComplete = async () => {
    setIsSubmitting(true);
    try {
      await api.put(`/bookings/${booking.booking_id}/complete`);
      toast.success("Booking marked as completed.");
      setCompleteSheetOpen(false);
      await onRefresh();
    } catch (err: unknown) {
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Could not mark as complete."
          : "Unexpected error."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">

        {/* Header strip */}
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
              LKR{" "}
              {Number(booking.calculated_cost).toLocaleString("en-LK", {
                minimumFractionDigits: 2,
              })}
            </p>
            <p className="text-[10px] text-[#EAF3DE]/55 mt-0.5">Estimated total</p>
          </div>
        </div>

        <div className="p-4">
          <BookingTimeline status={booking.booking_status} />
          <BookingStatusBanner status={booking.booking_status} />
          <BookingInfoGrid booking={booking} />
          <BookingActions
            status={booking.booking_status}
            onCancelSheet={openCancelSheet}
            onCompleteSheet={() => setCompleteSheetOpen(true)}
          />
        </div>

      </div>

      {/* Bottom sheets — rendered outside card to overlay full screen */}
      {cancelSheetOpen && (
        <CancelSheet
          mode={sheetMode}
          onClose={() => setCancelSheetOpen(false)}
          onSubmit={handleCancelSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {completeSheetOpen && (
        <CompleteConfirmSheet
          onClose={() => setCompleteSheetOpen(false)}
          onConfirm={handleMarkComplete}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
};

export default BookingCardFM;