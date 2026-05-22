// Step2ReviewConfirm.tsx
"use client";
import { Harvester } from "@/types/harvester";
import { BookingSelection, AdditionalCharge, CostBreakdown } from "./bookingTypes";
import { MapPin, Clock } from "lucide-react";

interface Props {
  harvester: Harvester & {
    owner_name?: string;
    current_location?: string;
    location_updated_at?: string;
  };
  selection: BookingSelection;
  additionalCharges: AdditionalCharge[];
  onBack: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function minsAgo(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  return m < 60 ? `${m} min ago` : `${Math.floor(m / 60)}h ago`;
}

function buildBreakdown(harvester: Props["harvester"], selection: BookingSelection): { rows: CostBreakdown[]; base: number } {
  const pricing = harvester.HarvesterPricings?.find((p) => p.rate_type === selection.pricingType);
  if (!pricing || !selection.field) return { rows: [], base: 0 };
  const rate = parseFloat(pricing.price_per_unit);
  const area = Number(selection.field.calculated_area_acres);

  if (selection.pricingType === "PER_AREA") {
    const base = rate * area;
    return {
      base,
      rows: [
        { label: "Field area", value: `${area.toFixed(3)} acres` },
        { label: "Rate", value: `LKR ${rate.toLocaleString()} / acre` },
        { label: "Base total", value: `LKR ${base.toLocaleString("en-LK", { minimumFractionDigits: 2 })}`, isTotal: true },
      ],
    };
  } else {
    const hrs = area / (Number(harvester.capacity) || 1);
    const base = rate * hrs;
    return {
      base,
      rows: [
        { label: "Field area", value: `${area.toFixed(3)} acres` },
        { label: "Machine capacity", value: `${harvester.capacity} acres/hr` },
        { label: "Estimated hours", value: `${hrs.toFixed(2)} hr` },
        { label: "Rate", value: `LKR ${rate.toLocaleString()} / hr` },
        { label: "Base total", value: `LKR ${base.toLocaleString("en-LK", { minimumFractionDigits: 2 })}`, isTotal: true },
      ],
    };
  }
}

const PriceCard: React.FC<{ title: string; badge?: string; rows: CostBreakdown[] }> = ({ title, badge, rows }) => (
  <div className="border border-[#C0DD97] rounded-xl overflow-hidden mb-3">
    <div className="flex items-center justify-between px-3 py-2 bg-[#EAF3DE]">
      <span className="text-[10px] font-medium text-[#3B6D11] uppercase tracking-widest">{title}</span>
      {badge && <span className="text-[10px] font-medium text-[#EAF3DE] bg-[#3B6D11] rounded-full px-2.5 py-0.5">{badge}</span>}
    </div>
    <div className="px-3 py-2.5">
      {rows.map((row, i) => (
        <div key={i} className={`flex justify-between text-xs py-1 ${row.isTotal ? "border-t border-gray-100 mt-1 pt-2 font-medium text-sm" : ""}`}>
          <span className="text-gray-500">{row.label}</span>
          <span className={`font-medium ${row.isTotal ? "text-[#3B6D11]" : "text-gray-900"}`}>{row.value}</span>
        </div>
      ))}
    </div>
  </div>
);

const Step2ReviewConfirm: React.FC<Props> = ({harvester, selection, additionalCharges, onBack, onConfirm, isSubmitting}) => {
  const { rows: baseRows, base } = buildBreakdown(harvester, selection);
  const addlTotal = additionalCharges.reduce((s, a) => s + a.amount, 0);
  const grand = base + addlTotal;
  const sv = selection.slot!.availability_range[0].value;
  const ev = selection.slot!.availability_range[1].value;

  const infoTiles = [
    { label: "Harvester", val: harvester.model_name },
    { label: "Owner", val: harvester.owner_name ?? "—" },
    { label: "Field", val: selection.field!.field_name },
    { label: "Area", val: `${Number(selection.field!.calculated_area_acres).toFixed(3)} acres` },
    { label: "Slot date", val: fmtDate(sv) },
    { label: "Time window", val: `${fmtTime(sv)} – ${fmtTime(ev)}` },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
        <h2 className="flex items-center gap-2 text-[#EAF3DE] font-medium text-sm">
          <Clock size={14} /> Pricing &amp; confirmation
        </h2>
        <span className="text-[11px] text-[#EAF3DE] bg-white/20 rounded-full px-2.5 py-0.5">Step 2 of 3</span>
      </div>

      <div className="p-4">
        {/* Harvester location */}
        {harvester.current_location && (
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3 flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-[#EAF3DE] flex items-center justify-center shrink-0">
              <MapPin size={16} className="text-[#3B6D11]" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-800">{harvester.model_name} — current location</p>
              <p className="text-[11px] text-[#3B6D11]">{harvester.current_location}</p>
              {harvester.location_updated_at && (
                <p className="text-[10px] text-gray-400">Updated {minsAgo(harvester.location_updated_at)}</p>
              )}
            </div>
          </div>
        )}

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {infoTiles.map((t) => (
            <div key={t.label} className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5">
              <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">{t.label}</p>
              <p className="text-xs font-medium text-gray-900">{t.val}</p>
            </div>
          ))}
        </div>

        {/* Base cost */}
        <PriceCard
          title="Base cost"
          badge={selection.pricingType === "PER_AREA" ? "Per area" : "Per hour"}
          rows={baseRows}
        />

        {/* Additional charges */}
        <PriceCard
          title="Additional charges"
          rows={[
            ...additionalCharges.map((a) => ({ label: a.label, value: `LKR ${a.amount.toLocaleString()}` })),
            { label: "Subtotal", value: `LKR ${addlTotal.toLocaleString()}`, isTotal: true },
          ]}
        />

        {/* Grand total */}
        <PriceCard
          title="Total estimate"
          rows={[
            { label: "Base cost", value: `LKR ${base.toLocaleString("en-LK", { minimumFractionDigits: 2 })}` },
            { label: "Additional charges", value: `LKR ${addlTotal.toLocaleString()}` },
            { label: "Grand total", value: `LKR ${grand.toLocaleString("en-LK", { minimumFractionDigits: 2 })}`, isTotal: true },
          ]}
        />
      </div>

      <div className="flex gap-2 px-4 py-3 border-t border-gray-100">
        <button onClick={onBack} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600">Back</button>
        <button
          onClick={onConfirm}
          disabled={isSubmitting}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium disabled:opacity-50"
        >
          {isSubmitting ? "Processing..." : "Confirm booking"}
          {!isSubmitting && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default Step2ReviewConfirm;