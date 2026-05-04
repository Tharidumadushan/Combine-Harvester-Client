"use client";

import { useState } from "react";
import { Harvester, HarvesterAvailability, RateType } from "@/types/harvester";
import { Field } from "@/types/field";
import { BookingSelection } from "./bookingTypes";
import { MapPin, CalendarDays, LayoutGrid, Clock, CheckCircle2 } from "lucide-react";

interface Props {
  harvester: Harvester;
  fields: Field[];
  selection: BookingSelection;
  onSelectionChange: (s: BookingSelection) => void;
  onNext: () => void;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function slotDuration(sv: string, ev: string) {
  const ms = new Date(ev).getTime() - new Date(sv).getTime();
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h > 0 ? h + "h " : ""}${m}m`;
}

const Step1SelectDetails: React.FC<Props> = ({harvester, fields, selection, onSelectionChange, onNext}) => {
  const [error, setError] = useState(false);

  const set = (patch: Partial<BookingSelection>) =>
    onSelectionChange({ ...selection, ...patch });

  const handleNext = () => {
    if (!selection.slot || !selection.field) { setError(true); return; }
    setError(false);
    onNext();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
        <h2 className="flex items-center gap-2 text-[#EAF3DE] font-medium text-sm">
          <CalendarDays size={14} /> Slot, field &amp; pricing
        </h2>
        <span className="text-[11px] text-[#EAF3DE] bg-white/20 rounded-full px-2.5 py-0.5">Step 1 of 3</span>
      </div>

      <div className="p-4 space-y-5">

        {/* Time slots */}
        <div>
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2">Available time slots</p>
          <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-[#C0DD97]">
            {harvester.HarvesterAvailabilities?.map((slot) => {
              const sv = slot.availability_range[0].value;
              const ev = slot.availability_range[1].value;
              const isSelected = selection.slot?.availability_id === slot.availability_id;
              return (
                <button
                  key={slot.availability_id}
                  type="button"
                  onClick={() => { set({ slot }); setError(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-colors
                    ${isSelected ? "border-[#3B6D11] bg-[#EAF3DE]" : "border-gray-200 bg-white hover:border-[#C0DD97]"}`}
                >
                  <div>
                    <span className="text-[11px] text-gray-400 block">{fmtDate(sv)}</span>
                    <span className="text-sm font-medium text-gray-900">
                      {fmtTime(sv)} — {fmtTime(ev)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[#639922]">{slotDuration(sv, ev)}</span>
                    <div className={`w-4 h-4 rounded-full border-[1.5px] flex items-center justify-center transition-colors
                      ${isSelected ? "bg-[#3B6D11] border-[#3B6D11]" : "border-gray-300"}`}
                    >
                      {isSelected && <CheckCircle2 size={10} className="text-[#EAF3DE]" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Field selection */}
        <div>
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2">Your fields</p>
          <div className="flex flex-col gap-2">
            {fields.map((field) => {
              const isSelected = selection.field?.field_id === field.field_id;
              return (
                <div
                  key={field.field_id}
                  onClick={() => { set({ field }); setError(false); }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-colors
                    ${isSelected ? "border-[#3B6D11] bg-[#EAF3DE]" : "border-gray-200 hover:border-[#C0DD97]"}`}
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EAF3DE] flex items-center justify-center shrink-0">
                    <MapPin size={16} className="text-[#3B6D11]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{field.field_name}</p>
                    <p className="text-[11px] text-gray-400">{Number(field.calculated_area_acres).toFixed(3)} acres</p>
                  </div>
                  {isSelected && <CheckCircle2 size={16} className="text-[#3B6D11]" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pricing method */}
        <div>
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2">Pricing method</p>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden">
            {(["PER_AREA", "PER_HOUR"] as RateType[]).map((type) => {
              const active = selection.pricingType === type;
              const supported = harvester.HarvesterPricings?.some((p) => p.rate_type === type);
              return (
                <button
                  key={type}
                  type="button"
                  disabled={!supported}
                  onClick={() => set({ pricingType: type })}
                  className={`flex-1 flex flex-col items-center py-2.5 text-xs font-medium border-r last:border-r-0 border-gray-200 transition-colors disabled:opacity-40
                    ${active ? "bg-[#3B6D11] text-[#EAF3DE]" : "bg-transparent text-gray-500 hover:bg-gray-50"}`}
                >
                  {type === "PER_AREA"
                    ? <LayoutGrid size={13} className="mb-1" />
                    : <Clock size={13} className="mb-1" />}
                  {type === "PER_AREA" ? "Per area" : "Per hour"}
                  <span className="text-[10px] opacity-70">
                    {type === "PER_AREA" ? "LKR / acre" : "LKR / hr"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selection summary strip */}
        {(selection.slot || selection.field) && (
          <div className="bg-[#EAF3DE] border border-[#C0DD97] rounded-xl p-3 space-y-2">
            {selection.slot && (
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[#639922]">Slot</span>
                <span className="font-medium text-[#27500A]">
                  {fmtDate(selection.slot.availability_range[0].value)} ·{" "}
                  {fmtTime(selection.slot.availability_range[0].value)} –{" "}
                  {fmtTime(selection.slot.availability_range[1].value)}
                </span>
              </div>
            )}
            {selection.field && (
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[#639922]">Field</span>
                <span className="font-medium text-[#27500A]">
                  {selection.field.field_name} ({Number(selection.field.calculated_area_acres).toFixed(3)} ac)
                </span>
              </div>
            )}
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#639922]">Rate type</span>
              <span className="font-medium text-[#27500A]">
                {selection.pricingType === "PER_AREA" ? "Per area (LKR/acre)" : "Per hour (LKR/hr)"}
              </span>
            </div>
          </div>
        )}

        {error && (
          <p className="text-[11px] text-red-600 text-center">Please select a time slot and a field to continue.</p>
        )}
      </div>

      <div className="flex gap-2 px-4 py-3 border-t border-gray-100">
        <button onClick={handleNext} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium">
          Continue
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>
    </div>
  );
};

export default Step1SelectDetails;