import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

interface Props {
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isSubmitting: boolean;
}

const CompleteConfirmSheet: React.FC<Props> = ({ onClose, onConfirm, isSubmitting }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl p-5">

        {/* Sheet handle */}
        <div className="w-9 h-[3px] rounded-full bg-gray-200 mx-auto mb-4" />

        {/* Icon */}
        <div className="flex justify-center mb-3">
          <div className="w-12 h-12 rounded-full bg-[#EAF3DE] flex items-center justify-center">
            <CheckCircle2 size={24} className="text-[#3B6D11]" />
          </div>
        </div>

        {/* Title */}
        <p className="text-sm font-semibold text-gray-900 text-center mb-1">
          Mark booking as completed?
        </p>
        <p className="text-xs text-gray-500 text-center mb-4">
          Only do this after the harvesting work is fully done on the field.
        </p>

        {/* Warning box */}
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5 mb-5">
          <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            <span className="font-semibold">This action cannot be undone.</span>{" "}
            Once marked as complete, the booking will be permanently closed and
            no further changes can be made.
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onClose}
            className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Not yet
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="py-2.5 rounded-xl text-sm font-medium bg-[#3B6D11] text-white hover:bg-[#2f5a0e] transition disabled:opacity-50"
          >
            {isSubmitting ? "Completing..." : "Yes, mark complete"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default CompleteConfirmSheet;