// components/Harvester/Availability/ConfirmDialog.tsx
"use client";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  confirmStyle: "delete" | "disable" | "enable";
  onConfirm: () => void;
  onCancel: () => void;
}

const CONFIRM_STYLES = {
  delete:  "bg-red-700 hover:bg-red-800 text-white",
  disable: "bg-amber-700 hover:bg-amber-800 text-white",
  enable:  "bg-[#3B6D11] hover:bg-[#2f5a0e] text-[#EAF3DE]",
};

export const ConfirmDialog: React.FC<Props> = ({
  open, title, message, confirmLabel, confirmStyle, onConfirm, onCancel,
}) => {
  if (!open) return null;

  return (
    // Backdrop — click outside to dismiss
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl p-5">
        {/* Handle */}
        <div className="w-9 h-[3px] rounded-full bg-gray-200 mx-auto mb-4" />
        <p className="text-sm font-medium text-gray-900 mb-1">{title}</p>
        <p className="text-xs text-gray-500 leading-relaxed mb-5">{message}</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onCancel}
            className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`py-2.5 rounded-xl text-sm font-medium transition-colors ${CONFIRM_STYLES[confirmStyle]}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};