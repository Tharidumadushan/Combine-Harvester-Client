"use client";

import React, { useState } from "react";
import { BookingWidget, BookingStatus } from "@/types/booking";
import api from "@/services/api";
import toast from "react-hot-toast";
import axios from "axios";
import { useRouter } from "next/navigation";

import BookingStatusBanner  from "./BookingStatusBanner";
import BookingInfoGrid      from "./BookingInfoGrid";
import BookingActions       from "./BookingActions";
import ConfirmActionSheet   from "./ConfirmActionSheet";
import { ActionVariant }    from "./ConfirmActionSheet";
import BookingTimeline from "../BookingCardFM/BookingTimeline";

interface Props {
  booking: BookingWidget;
  onRefresh: () => Promise<void>;
}

// Maps each action variant to the API endpoint to call
const ACTION_ENDPOINT: Record<ActionVariant, string> = {
  accept:               "accept",
  reject:               "reject",
  start_progress:       "inprogress",
  approve_cancellation: "resolve-cancellation",  // body: { action: "APPROVE" }
  reject_cancellation:  "resolve-cancellation",  // body: { action: "REJECT"  }
};

const BookingCardHO: React.FC<Props> = ({ booking, onRefresh }) => {
  const router = useRouter();

  const [activeSheet,  setActiveSheet ] = useState<ActionVariant | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Open a confirmation sheet for the chosen action ──────────────────────
  const openSheet = (variant: ActionVariant) => setActiveSheet(variant);
  const closeSheet = () => setActiveSheet(null);

  // ── Execute the API call for whichever action was confirmed ──────────────
  const handleConfirm = async () => {
    if (!activeSheet) return;
    setIsSubmitting(true);

    try {
      const endpoint = ACTION_ENDPOINT[activeSheet];
      const url      = `/bookings/${booking.booking_id}/${endpoint}`;

      // resolve-cancellation needs a body to tell backend APPROVE or REJECT
      if (activeSheet === "approve_cancellation") {
        await api.patch(url, { action: "APPROVE" });
        toast.success("Cancellation approved. Booking has been cancelled.");

      } else if (activeSheet === "reject_cancellation") {
        await api.patch(url, { action: "REJECT" });
        toast.success("Cancellation request rejected. Booking remains confirmed.");

      } else {
        await api.put(url);
        const successMessages: Record<ActionVariant, string> = {
          accept:               "Booking accepted successfully.",
          reject:               "Booking rejected.",
          start_progress:       "Booking marked as in progress.",
          approve_cancellation: "",
          reject_cancellation:  "",
        };
        toast.success(successMessages[activeSheet]);
      }

      closeSheet();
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
          <BookingTimeline     status={booking.booking_status} />
          <BookingStatusBanner status={booking.booking_status} />
          <BookingInfoGrid     booking={booking} />
          <BookingActions status={booking.booking_status} onAction={openSheet}
          />

          {/* View details — always visible */}
          <button
            onClick={() => router.push(`/en/booking/bookingdetails/${booking.booking_id}`)}
            className="w-full py-2.5 rounded-xl text-sm font-medium bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors"
          >
            View booking details
          </button>
        </div>

      </div>

      {/* Confirmation sheet — only mounts when an action is triggered */}
      {activeSheet && (
        <ConfirmActionSheet
          variant={activeSheet}
          onClose={closeSheet}
          onConfirm={handleConfirm}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
};

export default BookingCardHO;