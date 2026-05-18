import React from "react";
import { BookingStatus } from "@/types/booking";
import { ActionVariant } from "./ConfirmActionSheet";
import { TERMINAL_STATUSES } from "./constants";

interface Props {
  status: BookingStatus;
  onAction: (variant: ActionVariant) => void;
}

const BookingActions: React.FC<Props> = ({ status, onAction }) => {

  console.warn(status);
  // Terminal statuses — no actions
  //if (TERMINAL_STATUSES.includes(status)) return null;

  return (
    <div className="flex flex-col gap-2 mb-2">

      {/* ── REQUESTED → owner accepts or rejects ───────────────────────────
       * New booking request. Owner reviews and decides.
       */}
      {status === "REQUESTED" && (
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onAction("reject")}
            className="py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-800 border border-red-100 hover:bg-red-100 transition-colors"
          >
            Reject
          </button>
          <button
            onClick={() => onAction("accept")}
            className="py-2.5 rounded-xl text-sm font-medium bg-[#3B6D11] text-[#EAF3DE] hover:bg-[#2f5a0e] transition-colors"
          >
            Accept
          </button>
        </div>
      )}

      {/* ── CONFIRMED → owner starts the job ───────────────────────────────
       * Booking is locked in. Owner marks work as started on the day.
       */}
      {status === "CONFIRMED" && (
        <button
          onClick={() => onAction("start_progress")}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-[#3B6D11] text-[#EAF3DE] hover:bg-[#2f5a0e] transition-colors"
        >
          Mark as in progress
        </button>
      )}

      {/* ── CANCELLATION_REQUESTED → owner approves or rejects request ──────
       * Farmer has asked to cancel. Owner sees two options.
       */}
      {status === "CANCELLATION_REQUESTED" && (
          <button
            onClick={() => onAction("approve_cancellation")}
            className="w-full py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-800 border border-red-100 hover:bg-red-100 transition-colors"
          >
            Approve cancellation
          </button>
      )}

      {/* ── IN_PROGRESS → no owner action, farmer completes ────────────────
       * Banner already tells the owner the farmer needs to mark complete.
       * No button needed here.
       */}

    </div>
  );
};

export default BookingActions;