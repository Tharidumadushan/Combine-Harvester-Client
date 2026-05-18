import React, { useState } from "react";
import { CANCEL_REASONS, REQUEST_CANCEL_REASONS } from "./constants";

export type SheetMode = "cancel" | "request" | "withdraw";

// Add reasons for withdraw mode
export const WITHDRAW_REASONS = [
  "Changed my mind",
  "Issue was resolved",
  "Rescheduled with owner",
  "Other",
] as const;

interface Props {
  mode: SheetMode;
  onClose: () => void;
  onSubmit: (reason: string) => Promise<void>;
  isSubmitting: boolean;
}

const CancelSheet: React.FC<Props> = ({ mode, onClose, onSubmit, isSubmitting }) => {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [customReason,   setCustomReason  ] = useState<string>("");
  const [error,          setError         ] = useState(false);

  const isCancel   = mode === "cancel";
  const isWithdraw = mode === "withdraw";

  const reasons =
    isCancel   ? CANCEL_REASONS          :
    isWithdraw ? WITHDRAW_REASONS        :
    REQUEST_CANCEL_REASONS;

  const title =
    isCancel   ? "Cancel booking"                :
    isWithdraw ? "Withdraw cancellation request" :
    "Request cancellation";

  const subtitle =
    isCancel
      ? "Why do you want to cancel? Select a reason below."
      : isWithdraw
        ? "Are you sure you want to withdraw your cancellation request? Your booking will return to confirmed status."
        : "Your booking is confirmed. The owner will review your cancellation request.";

  const submitLabel =
    isCancel   ? "Cancel booking"  :
    isWithdraw ? "Withdraw request":
    "Send request";

  const submitClass =
    isCancel   ? "bg-red-700 hover:bg-red-800"     :
    isWithdraw ? "bg-gray-700 hover:bg-gray-800"   :
    "bg-amber-700 hover:bg-amber-800";

  const handleSubmit = async () => {
    const finalReason = selectedReason || customReason.trim();
    if (!finalReason) { setError(true); return; }
    await onSubmit(finalReason);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl p-5 max-h-[90vh] overflow-y-auto">

        <div className="w-9 h-[3px] rounded-full bg-gray-200 mx-auto mb-4" />

        <p className="text-sm font-medium text-gray-900 mb-1">{title}</p>
        <p className="text-xs text-gray-400 mb-4">{subtitle}</p>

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

        <textarea
          value={customReason}
          onChange={(e) => { setCustomReason(e.target.value); setError(false); }}
          placeholder="Add more details (optional)..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11] focus:border-transparent outline-none resize-none min-h-[72px] mb-3 transition"
        />

        {error && (
          <p className="text-[11px] text-red-600 mb-3">
            Please select a reason or type one to continue.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onClose}
            className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            {isWithdraw ? "Keep request" : "Keep booking"}
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`py-2.5 rounded-xl text-sm font-medium text-white transition disabled:opacity-50 ${submitClass}`}
          >
            {isSubmitting ? "Sending..." : submitLabel}
          </button>
        </div>

      </div>
    </div>
  );
};

export default CancelSheet;