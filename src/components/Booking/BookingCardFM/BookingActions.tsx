import React from "react";
import { BookingStatus } from "@/types/booking";
import { SheetMode } from "./CancelSheet";
import { TERMINAL_STATUSES } from "./constants";

interface Props {
  status: BookingStatus;
  onCancelSheet: (mode: SheetMode) => void;
  onCompleteSheet: () => void;
}

const BookingActions: React.FC<Props> = ({ status, onCancelSheet, onCompleteSheet }) => {

  // ── Terminal statuses — no actions at all ──────────────────────────────
  // REJECTED, CANCELLED_BY_FARMER, CANCELLED_BY_OWNER,
  // CANCELLATION_APPROVED, COMPLETED
  if (TERMINAL_STATUSES.includes(status)) return null;

  return (
    <div className="flex flex-col gap-2">

      {/* ── REQUESTED → farmer can directly cancel ─────────────────────────
       * Booking not yet confirmed, owner hasn't acted yet.
       * Farmer can pull out immediately with no approval needed.
       */}
      {status === "REQUESTED" && (
        <button
          onClick={() => onCancelSheet("cancel")}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-800 border border-red-100 hover:bg-red-100 transition-colors"
        >
          Cancel booking
        </button>
      )}

      {/* ── CONFIRMED → farmer must request cancellation from owner ────────
       * Owner has already confirmed. Farmer cannot cancel directly.
       * A request is sent and owner decides to approve or reject it.
       */}
      {status === "CONFIRMED" && (
        <button
          onClick={() => onCancelSheet("request")}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-amber-50 text-amber-800 border border-amber-100 hover:bg-amber-100 transition-colors"
        >
          Request cancellation
        </button>
      )}

      {/* ── CANCELLATION_REQUESTED → farmer is waiting, can withdraw ───────
       * Request has been sent. Farmer cannot do anything except
       * withdraw their cancellation request to revert to CONFIRMED.
       */}
      {status === "CANCELLATION_REQUESTED" && (
        <button
          onClick={() => onCancelSheet("withdraw")}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors"
        >
          Withdraw cancellation request
        </button>
      )}

      {/* ── IN_PROGRESS → farmer marks the work as done ────────────────────
       * Harvesting is underway. Farmer confirms completion after
       * the physical work on the field is finished.
       * Opens a confirmation sheet — action cannot be undone.
       */}
      {status === "IN_PROGRESS" && (
        <button
          onClick={onCompleteSheet}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-[#3B6D11] text-[#EAF3DE] hover:bg-[#2f5a0e] transition-colors"
        >
          Mark as completed
        </button>
      )}

    </div>
  );
};

export default BookingActions;