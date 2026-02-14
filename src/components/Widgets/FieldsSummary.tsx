import api from "@/services/api";
import { Field } from "@/types/field";
import { MapIcon, Ruler, Layers, Calendar } from "lucide-react";
import React, { useEffect, useState } from "react";

const FieldsSummary: React.FC = () => {
  const [fields, setFields] = useState<Field[]>([]);


  useEffect(() => {
    
  const fetchFields = async () => {
    try {
      const response = await api.get<Field[]>("/fields");
      setFields(response.data);
    } catch (err) {
      console.log(err);
    }
  };

    fetchFields();
  }, []);

  const getSizeLabel = (area: number) => {
    if (area < 1) return "Small";
    if (area < 3) return "Medium";
    return "Large";
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <MapIcon className="w-5 h-5 text-green-600" />
          My Fields
        </h3>
        <span className="text-xs text-gray-400">
          {fields.length} fields
        </span>
      </div>

      {fields.length > 0 ? (
        <div className="max-h-[220px] overflow-y-auto space-y-4 pr-2 snap-y snap-mandatory scroll-smooth">

          {fields.map((field) => {
            const area = Number(field.calculated_area_acres);
            const polygonPoints =
              field.field_polygon?.coordinates?.[0]?.length ?? 0;

            return (
              <div
                key={field.field_id}
                className="snap-start p-4 rounded-xl border border-gray-100 bg-gray-50 hover:shadow-md transition-all duration-200"
              >
                {/* Top Row */}
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm font-semibold text-gray-800">
                    {field.field_name}
                  </p>

                  <span className="px-2 py-1 text-[10px] font-semibold rounded-full bg-green-100 text-green-700 uppercase tracking-wide">
                    {getSizeLabel(area)}
                  </span>
                </div>

                {/* Area */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                  <Ruler className="w-3 h-3 text-green-600" />
                  <span>
                    {area.toFixed(2)} Acres
                  </span>
                </div>

                {/* Polygon Info */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <Layers className="w-3 h-3 text-emerald-600" />
                  <span>
                    {polygonPoints} boundary points
                  </span>
                </div>

                {/* Created Date */}
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Calendar className="w-3 h-3" />
                  Added{" "}
                  {new Date(field.created_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-400 text-sm">
          No fields available.
        </div>
      )}
    </div>
  );
};

export default FieldsSummary;
