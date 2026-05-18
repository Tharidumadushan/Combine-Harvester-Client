// components/Harvester/Availability/BulkSlotResultModal.tsx
"use client";

import { BulkSlotResponse } from "@/types/availability";
import { CheckCircle2, XCircle, AlertTriangle, X } from "lucide-react";

interface Props {
  result: BulkSlotResponse;
  onClose: () => void;
  onNavigate: () => void; // called when user confirms and we navigate away
}

function fmtDT(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day:    "2-digit",
    month:  "short",
    hour:   "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export const BulkSlotResultModal: React.FC<Props> = ({
  result, onClose, onNavigate,
}) => {
  const allCreated = result.skipped_count === 0;
  const allSkipped = result.created_count === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl overflow-hidden max-h-[85vh] flex flex-col">

        {/* Header */}
        <div className={`px-5 py-4 flex items-center justify-between ${
          allSkipped ? "bg-red-700" : allCreated ? "bg-[#3B6D11]" : "bg-amber-600"
        }`}>
          <div className="flex items-center gap-2.5">
            {allSkipped
              ? <XCircle size={18} className="text-white" />
              : allCreated
                ? <CheckCircle2 size={18} className="text-[#EAF3DE]" />
                : <AlertTriangle size={18} className="text-white" />}
            <div>
              <p className="text-sm font-medium text-white">
                {allSkipped
                  ? "No slots created"
                  : allCreated
                    ? "All slots created"
                    : "Partially created"}
              </p>
              <p className="text-[10px] text-white/65 mt-0.5">{result.message}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary pills */}
        <div className="flex gap-3 px-5 py-3 border-b border-gray-100">
          <div className="flex items-center gap-1.5 bg-[#EAF3DE] border border-[#C0DD97] rounded-full px-3 py-1">
            <CheckCircle2 size={11} className="text-[#3B6D11]" />
            <span className="text-[11px] font-medium text-[#27500A]">
              {result.created_count} created
            </span>
          </div>
          {result.skipped_count > 0 && (
            <div className="flex items-center gap-1.5 bg-red-50 border border-red-100 rounded-full px-3 py-1">
              <XCircle size={11} className="text-red-600" />
              <span className="text-[11px] font-medium text-red-700">
                {result.skipped_count} skipped
              </span>
            </div>
          )}
        </div>

        {/* Skipped slots list — scrollable */}
        {result.skipped_count > 0 && (
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">
              Skipped slots — already overlap with existing ones
            </p>
            {result.skipped.map((slot, i) => (
              <div
                key={i}
                className="bg-red-50 border border-red-100 rounded-xl p-3"
              >
                {/* Proposed time */}
                <div className="flex items-center gap-2 mb-1.5">
                  <XCircle size={12} className="text-red-500 shrink-0" />
                  <p className="text-xs font-medium text-red-800">
                    {fmtDT(slot.proposed_start)} – {fmtDT(slot.proposed_end)}
                  </p>
                </div>
                {/* Reason */}
                <p className="text-[11px] text-red-600 leading-relaxed pl-5">
                  {slot.reason}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-2">
          {result.created_count > 0 ? (
            <>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Stay here
              </button>
              <button
                onClick={onNavigate}
                className="flex-1 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] transition-colors"
              >
                View all slots
              </button>
            </>
          ) : (
            // All slots were skipped — only option is to go back and adjust
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-red-700 text-white text-sm font-medium hover:bg-red-800 transition-colors"
            >
              Close and adjust slots
            </button>
          )}
        </div>

      </div>
    </div>
  );
};