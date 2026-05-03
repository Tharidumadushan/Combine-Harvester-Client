"use client";

import { Field } from "@/types/field";
import { MapPin, Pencil, Trash2, Ruler, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";

interface FieldProps {
  field: Field;
  handleDelete: (fieldId: string) => Promise<void>;
}

const FieldListItem: React.FC<FieldProps> = ({ field, handleDelete }) => {
  const router = useRouter();

  const acres = Number(field.calculated_area_acres);
  const sqm = Math.round(acres * 4046.86);


  return (
    <div className="rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-sm">

      {/* Header strip — paddy green */}
      <div className="bg-[#3B6D11] px-4 py-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <MapPin className="w-5 h-5 text-[#EAF3DE]" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-base font-semibold text-[#EAF3DE] leading-tight truncate">
            {field.field_name}
          </h3>
          <p className="text-[11px] text-[#EAF3DE]/60 mt-0.5">
            Field · ...{field.field_id.slice(-6)}
          </p>
        </div>

        <span className="shrink-0 text-[11px] text-[#EAF3DE] bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5">
          Active
        </span>
      </div>

      {/* Body */}
      <div className="p-4">

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">

          {/* Area */}
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
            <p className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-gray-400 font-medium mb-1">
              <Ruler size={10} className="text-amber-600" />
              Total area
            </p>
            <p className="text-lg font-semibold text-gray-900 leading-tight">
              {acres.toFixed(3)}
            </p>
            <p className="text-xs text-gray-500">Acres</p>
            <p className="text-xs text-gray-400">{sqm.toLocaleString()} m²</p>
          </div>

          {/* Date */}
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
            <p className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-gray-400 font-medium mb-1">
              <Calendar size={10} className="text-blue-500" />
              Added on
            </p>
            <p className="text-lg font-semibold text-gray-900 leading-tight">
              {new Date(field.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            </p>
            <p className="text-xs text-gray-500">
              {new Date(field.created_at).getFullYear()}
            </p>
          </div>

        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 mb-4" />

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => router.push(`/en/dashboard/fields/edit/${field.field_id}`)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-medium
              bg-[#EAF3DE] text-[#27500A] border border-[#C0DD97]
              active:opacity-75 transition-opacity"
          >
            <Pencil size={13} />
            Edit field
          </button>

          <button
            onClick={() => handleDelete(field.field_id)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-medium
              bg-red-50 text-red-800 border border-red-100
              active:opacity-75 transition-opacity"
          >
            <Trash2 size={13} />
            Delete
          </button>
        </div>

      </div>
    </div>
  );
};

export default FieldListItem;