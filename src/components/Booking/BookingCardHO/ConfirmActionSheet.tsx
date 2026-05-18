import React from "react";
import { AlertTriangle, AlertCircle } from "lucide-react";

export type ActionVariant =
  | "accept"
  | "reject"
  | "start_progress"
  | "approve_cancellation"
  | "reject_cancellation";

interface ActionConfig {
  title: string;
  description: string;
  warningText: string;
  confirmLabel: string;
  cancelLabel: string;
  confirmClass: string;
  warningVariant: "yellow" | "red" | "blue";
}

const ACTION_CONFIG: Record<ActionVariant, ActionConfig> = {
  accept: {
    title: "Accept booking?",
    description: "You are about to confirm this booking. The farmer will be notified.",
    warningText: "Once accepted, the farmer can only cancel through a cancellation request that you must approve.",
    confirmLabel: "Accept booking",
    cancelLabel: "Not now",
    confirmClass: "bg-[#3B6D11] hover:bg-[#2f5a0e] text-white",
    warningVariant: "yellow",
  },
  reject: {
    title: "Reject booking?",
    description: "You are about to reject this booking request. The farmer will be notified.",
    warningText: "This action cannot be undone. The booking will be permanently rejected.",
    confirmLabel: "Reject booking",
    cancelLabel: "Keep pending",
    confirmClass: "bg-red-700 hover:bg-red-800 text-white",
    warningVariant: "red",
  },
  start_progress: {
    title: "Mark as in progress?",
    description: "Confirm that harvesting work has started on the field.",
    warningText: "Once marked as in progress, the booking cannot be cancelled. Only the farmer can mark it as completed after the work is done.",
    confirmLabel: "Start progress",
    cancelLabel: "Not yet",
    confirmClass: "bg-blue-700 hover:bg-blue-800",
    warningVariant: "blue",
  },
  approve_cancellation: {
    title: "Approve cancellation request?",
    description: "The farmer has requested to cancel this confirmed booking.",
    warningText: "Approving this will permanently cancel the booking and the time slot will be released. This cannot be undone.",
    confirmLabel: "Approve cancellation",
    cancelLabel: "Keep booking",
    confirmClass: "bg-red-700 hover:bg-red-800",
    warningVariant: "red",
  },
  reject_cancellation: {
    title: "Reject cancellation request?",
    description: "You are about to reject the farmer's cancellation request.",
    warningText: "The booking will remain confirmed and the farmer will be notified that their request was denied.",
    confirmLabel: "Reject request",
    cancelLabel: "Go back",
    confirmClass: "bg-amber-700 hover:bg-amber-800 ",
    warningVariant: "yellow",
  },
};

// Warning box colours per variant
const WARNING_STYLES = {
  yellow: {
    box: "bg-amber-50 border-amber-100",
    icon: "text-amber-600",
    text: "text-amber-800",
  },
  red: {
    box: "bg-red-50 border-red-100",
    icon: "text-red-600",
    text: "text-red-800",
  },
  blue: {
    box: "bg-blue-50 border-blue-100",
    icon: "text-blue-600",
    text: "text-blue-800",
  },
};

interface Props {
  variant: ActionVariant;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isSubmitting: boolean;
}

const ConfirmActionSheet: React.FC<Props> = ({
  variant, onClose, onConfirm, isSubmitting,
}) => {
  const config = ACTION_CONFIG[variant];
  const warnStyle = WARNING_STYLES[config.warningVariant];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl p-5">

        {/* Handle */}
        <div className="w-9 h-[3px] rounded-full bg-gray-200 mx-auto mb-4" />

        {/* Title & description */}
        <p className="text-sm font-semibold text-gray-900 mb-1">{config.title}</p>
        <p className="text-xs text-gray-500 mb-4">{config.description}</p>

        {/* Warning box */}
        <div className={`flex items-start gap-2 border rounded-xl px-3 py-2.5 mb-5 ${warnStyle.box}`}>
          <AlertTriangle size={14} className={`shrink-0 mt-0.5 ${warnStyle.icon}`} />
          <p className={`text-xs leading-relaxed ${warnStyle.text}`}>
            {config.warningText}
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onClose}
            className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            {config.cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className={`py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50 ${config.confirmClass}`}
          >
            {isSubmitting ? "Processing..." : config.confirmLabel}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmActionSheet;