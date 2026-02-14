"use client";

import { Field } from "@/types/field";
import { MapIcon, Pencil, Trash2, Ruler, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";

interface FieldProps {
  field: Field;
  handleDelete: (fieldId: string) => Promise<void>;
}

const FieldListItem: React.FC<FieldProps> = ({ field, handleDelete }) => {
  const router = useRouter();

  const acres = Number(field.calculated_area_acres);
  const sqm = acres * 4046.86;

  return (
    <div className="glass-widget rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">

      {/* Top Section */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-green-100 rounded-xl">
            <MapIcon className="w-6 h-6 text-green-600" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-gray-800">
              {field.field_name}
            </h3>
            <p className="text-xs text-gray-400">
              ID: ...{field.field_id.slice(-6)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

        {/* Area */}
        <div className="flex items-start gap-3">
          <Ruler className="text-amber-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Total Area
            </p>
            <p className="text-base font-semibold text-gray-800">
              {acres.toFixed(3)} Acres
            </p>
            <p className="text-sm text-gray-500">
              {sqm.toFixed(0)} m²
            </p>
          </div>
        </div>

        {/* Created Date */}
        <div className="flex items-start gap-3">
          <Calendar className="text-blue-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Added On
            </p>
            <p className="text-base font-semibold text-gray-800">
              {new Date(field.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t">

        <button
          onClick={() =>
            router.push(`/en/dashboard/fields/edit/${field.field_id}`)
          }
          className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition flex items-center justify-center gap-2"
        >
          <Pencil size={16} />
          Edit
        </button>

        <button
          onClick={() => handleDelete(field.field_id)}
          className="flex-1 py-3 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition flex items-center justify-center gap-2"
        >
          <Trash2 size={16} />
          Delete
        </button>

      </div>
    </div>
  );
};

export default FieldListItem;
