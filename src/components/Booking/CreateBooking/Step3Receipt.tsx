// Step3Receipt.tsx
"use client";
import { useRef } from "react";
import { Harvester } from "@/types/harvester";
import { BookingSelection, AdditionalCharge } from "./bookingTypes";
import { Download, Check } from "lucide-react";

interface Props {
  harvester: Harvester & { owner_name?: string };
  selection: BookingSelection;
  additionalCharges: AdditionalCharge[];
  bookingId: string;
  createdAt: string;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

const Step3Receipt: React.FC<Props> = ({harvester, selection, additionalCharges, bookingId, createdAt}) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  const pricing = harvester.HarvesterPricings?.find((p) => p.rate_type === selection.pricingType);
  const rate = parseFloat(pricing?.price_per_unit ?? "0");
  const area = Number(selection.field!.calculated_area_acres);
  const base = selection.pricingType === "PER_AREA"? rate * area: rate * (area / (Number(harvester.capacity) || 0));
  const addlTotal = additionalCharges.reduce((s, a) => s + a.amount, 0);
  const grand = base + addlTotal;
  const sv = selection.slot!.availability_range[0].value;
  const ev = selection.slot!.availability_range[1].value;

  const handleDownload = () => {
    // In production: import html2pdf from 'html2pdf.js' and call:
    // html2pdf().from(receiptRef.current).save(`aswenna-receipt-${bookingId}.pdf`);
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
        <h2 className="flex items-center gap-2 text-[#EAF3DE] font-medium text-sm">
          <Check size={14} /> Booking confirmed
        </h2>
        <span className="text-[11px] text-[#EAF3DE] bg-white/20 rounded-full px-2.5 py-0.5">Step 3 of 3</span>
      </div>

      {/* Success message */}
      <div className="text-center px-4 pt-5 pb-2">
        <div className="w-12 h-12 rounded-full bg-[#EAF3DE] flex items-center justify-center mx-auto mb-3">
          <Check size={22} className="text-[#3B6D11]" />
        </div>
        <p className="font-serif text-xl text-gray-900">Request sent!</p>
        <p className="text-sm text-gray-400 mt-1">The owner will review and approve your booking.</p>
      </div>

      {/* Receipt */}
      <div className="px-4 pb-4">
        <div ref={receiptRef} className="border border-gray-200 rounded-xl overflow-hidden mt-4">
          {/* Receipt header */}
          <div className="bg-[#3B6D11] px-4 py-5 text-center">
            <p className="font-serif text-[22px] text-[#EAF3DE] tracking-wide">
              අස්වැන්න · Aswenna
            </p>
            <p className="text-[11px] text-[#EAF3DE]/60 mt-1">Harvest booking receipt</p>
            <span className="inline-block mt-2 text-[10px] font-medium text-[#EAF3DE] bg-white/15 rounded-full px-3 py-1 tracking-widest">
              {bookingId}
            </span>
          </div>

          {/* Receipt rows */}
          <div className="px-4 py-3 space-y-0">
            {[
              { k: "Booking ID", v: bookingId },
              { k: "Harvester", v: harvester.model_name },
              { k: "Owner", v: harvester.owner_name ?? "—" },
              { k: "Field", v: selection.field!.field_name },
              { k: "Field area", v: `${area.toFixed(3)} acres` },
              { k: "Pricing method", v: selection.pricingType === "PER_AREA" ? "Per area" : "Per hour" },
              { k: "Slot date", v: fmtDate(sv) },
              { k: "Time window", v: `${fmtTime(sv)} – ${fmtTime(ev)}` },
              { k: "Base cost", v: `LKR ${base.toLocaleString("en-LK", { minimumFractionDigits: 2 })}` },
              ...additionalCharges.map((a) => ({ k: a.label, v: `LKR ${a.amount.toLocaleString()}` })),
              { k: "Booking created", v: fmtDate(createdAt) },
            ].map((row) => (
              <div key={row.k} className="flex justify-between py-2 border-b border-gray-100 last:border-b-0">
                <span className="text-xs text-gray-400">{row.k}</span>
                <span className="text-xs font-medium text-gray-900 text-right max-w-[55%]">{row.v}</span>
              </div>
            ))}

            <div className="flex justify-between items-center bg-[#EAF3DE] rounded-xl px-3 py-3 mt-2">
              <span className="text-xs font-medium text-[#3B6D11]">Total estimate</span>
              <span className="text-base font-medium text-[#27500A]">
                LKR {grand.toLocaleString("en-LK", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="text-center px-4 py-3 border-t border-gray-100">
            <p className="text-[10px] text-gray-400">
              Thank you for using Aswenna. This is an estimated receipt. Final charges may vary.
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <button
          onClick={handleDownload}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium"
        >
          <Download size={14} /> Download receipt
        </button>
      </div>
    </div>
  );
};

export default Step3Receipt;