import api from "@/services/api";
import { Field } from "@/types/field";
import { UserResponse } from "@/types/userData";
import { MapIcon } from "lucide-react";
import React, { useEffect, useState } from "react";

const fields = [{
  field_id: 10,
  farmer_id: 20,
  field_name: 'TharinduField',
  calculated_area_acres: 20, // Stored as string/decimal for precision
  field_polygon: 'GeoJSONPolygon',
  created_at: '10.30',
  updated_at: '20.30'
}]

const FieldsSummary:React.FC = () => {
  const [fields, setFields] = useState<Field[]>([]);

    // Fetch the list of fields for the authenticated farmer 
    const fetchFields = async () => {
        try {
            const response = await api.get<Field[]>('/fields');
            setFields(response.data);
        } catch (err: unknown) {
            console.log(err);
        } 
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchFields();
    }, []);

    return(
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
    <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
      <MapIcon className="w-5 h-5 text-green-600" /> My Fields
    </h3>
    <div className="space-y-3 max-h-40 overflow-y-auto">
      {fields.map(field => (
        <div key={field.field_id} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm font-bold text-gray-800">{field.field_name}</p>
            <p className="text-[10px] text-gray-500">{field.calculated_area_acres} Acres</p>
          </div>
          <button className="text-xs bg-green-700 text-white px-3 py-1 rounded-md font-bold hover:bg-green-800">
            Book
          </button>
        </div>
      ))}
    </div>
  </div>
    )
;}
export default FieldsSummary;