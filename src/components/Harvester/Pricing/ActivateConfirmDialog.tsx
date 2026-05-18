"use client";

import { HarvesterPricing } from "@/types/pricing";
import { AlertTriangle, X } from "lucide-react";

interface Props {
  open:           boolean;
  pricing:        HarvesterPricing | null;  // the one being activated
  conflicting:    HarvesterPricing[];        // currently active ones of same type
  onConfirm:      () => void;
  onCancel:       () => void;
}

const RATE_LABEL: Record<string, string> = {
  PER_AREA: "Per area",
  PER_HOUR: "Per hour",
};

export const ActivateConfirmDialog: React.FC<Props> = ({
  open, pricing, conflicting, onConfirm, onCancel,
}) => {
  if (!open || !pricing) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="bg-white w-full max-w-lg rounded-t-2xl p-5">
        <div className="w-9 h-[3px] rounded-full bg-gray-200 mx-auto mb-4" />

        {/* Warning icon + title */}
        <div className="flex items-start gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
            <AlertTriangle size={16} className="text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              Activate this pricing?
            </p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Only one <strong>{RATE_LABEL[pricing.rate_type]}</strong> pricing
              can be active at a time. Activating{" "}
              <strong>
                {pricing.pricing_name ?? `LKR ${pricing.price_per_unit}`}
              </strong>{" "}
              will automatically deactivate the following:
            </p>
          </div>
        </div>

        {/* List of pricings that will be deactivated */}
        <div className="space-y-2 mb-5">
          {conflicting.map((c) => (
            <div
              key={c.pricing_id}
              className="flex items-center justify-between bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5"
            >
              <div>
                <p className="text-xs font-medium text-amber-800">
                  {c.pricing_name ?? `LKR ${Number(c.price_per_unit).toLocaleString("en-LK")}`}
                </p>
                <p className="text-[10px] text-amber-600 mt-0.5">
                  {RATE_LABEL[c.rate_type]} · LKR {Number(c.price_per_unit).toLocaleString("en-LK")} · Currently active
                </p>
              </div>
              <span className="text-[9px] font-medium bg-amber-200 text-amber-800 rounded-full px-2 py-0.5">
                Will deactivate
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onCancel}
            className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] transition-colors"
          >
            Yes, activate
          </button>
        </div>
      </div>
    </div>
  );
};