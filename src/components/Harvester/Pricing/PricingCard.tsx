"use client";

import { HarvesterPricing, RateType } from "@/types/pricing";
import {
  Pencil, Trash2, CheckCircle2, EyeOff,
  LayoutGrid, Clock, Banknote,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  pricing:      HarvesterPricing;
  harvesterId:  string;
  hasConflict:  boolean;  // another active pricing of same type exists
  onActivate:   () => void;
  onDeactivate: () => void;
  onDelete:     () => void;
}

const RATE_ICON: Record<RateType, React.ReactNode> = {
  PER_AREA: <LayoutGrid size={13} />,
  PER_HOUR: <Clock size={13} />,
};

const RATE_LABEL: Record<RateType, string> = {
  PER_AREA: "Per area",
  PER_HOUR: "Per hour",
};

const RATE_UNIT: Record<RateType, string> = {
  PER_AREA: "/ acre",
  PER_HOUR: "/ hr",
};

export const PricingCard: React.FC<Props> = ({
  pricing, harvesterId, hasConflict,
  onActivate, onDeactivate, onDelete,
}) => {
  const router = useRouter();

  return (
    <div className={`bg-white border rounded-2xl overflow-hidden shadow-sm ${
      pricing.is_active ? "border-[#C0DD97]" : "border-gray-100 opacity-75"
    }`}>

      {/* Card header */}
      <div className={`flex items-center justify-between px-4 py-2.5 ${
        pricing.is_active ? "bg-[#EAF3DE]" : "bg-gray-50"
      }`}>
        <div className={`flex items-center gap-1.5 text-xs font-medium ${
          pricing.is_active ? "text-[#27500A]" : "text-gray-500"
        }`}>
          {RATE_ICON[pricing.rate_type]}
          {RATE_LABEL[pricing.rate_type]}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Active / inactive badge */}
          <span className={`text-[9px] font-medium rounded-full px-2.5 py-0.5 ${
            pricing.is_active
              ? "bg-[#3B6D11] text-[#EAF3DE]"
              : "bg-gray-200 text-gray-500"
          }`}>
            {pricing.is_active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="p-4">

        {/* Pricing name */}
        {pricing.pricing_name && (
          <p className="text-xs font-medium text-gray-500 mb-1">
            {pricing.pricing_name}
          </p>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-1.5 mb-3">
          <span className="text-xs text-gray-400 font-medium">{pricing.currency}</span>
          <span className="font-serif text-2xl text-gray-900 leading-tight">
            {Number(pricing.price_per_unit).toLocaleString("en-LK", {
              minimumFractionDigits: 2,
            })}
          </span>
          <span className="text-xs text-gray-400">{RATE_UNIT[pricing.rate_type]}</span>
        </div>

        {/* Conflict warning — shown on inactive cards when another active exists */}
        {!pricing.is_active && hasConflict && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 mb-3">
            <span className="text-[10px] text-amber-700 leading-relaxed">
              Activating this will deactivate the current active{" "}
              <strong>{RATE_LABEL[pricing.rate_type]}</strong> pricing.
            </span>
          </div>
        )}

        {/* Ref */}
        <p className="text-[10px] text-gray-300 mb-3">
          ID: ...{pricing.pricing_id.slice(-6)}
        </p>

        {/* Actions */}
        <div className="grid grid-cols-3 gap-2">

          {/* Edit */}
          <button
            onClick={() =>
              router.push(
                `/en/dashboard/harvesters/pricing/${harvesterId}/edit/${pricing.pricing_id}`
              )
            }
            className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-gray-50 text-gray-700 border border-gray-200 text-xs font-medium hover:bg-gray-100 transition-colors"
          >
            <Pencil size={11} /> Edit
          </button>

          {/* Activate / Deactivate */}
          {pricing.is_active ? (
            <button
              onClick={onDeactivate}
              className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-100 text-xs font-medium hover:bg-amber-100 transition-colors"
            >
              <EyeOff size={11} /> Disable
            </button>
          ) : (
            <button
              onClick={onActivate}
              className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-[#EAF3DE] text-[#27500A] border border-[#C0DD97] text-xs font-medium hover:bg-[#C0DD97] transition-colors"
            >
              <CheckCircle2 size={11} /> Activate
            </button>
          )}

          {/* Delete */}
          <button
            onClick={onDelete}
            disabled={pricing.is_active}
            title={pricing.is_active ? "Deactivate before deleting" : undefined}
            className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-red-50 text-red-800 border border-red-100 text-xs font-medium hover:bg-red-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 size={11} /> Delete
          </button>

        </div>

        {pricing.is_active && (
          <p className="text-[10px] text-gray-400 text-center mt-2">
            Deactivate before deleting an active pricing
          </p>
        )}

      </div>
    </div>
  );
};