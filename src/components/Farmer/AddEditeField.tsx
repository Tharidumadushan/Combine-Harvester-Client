'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { AlertCircle, ArrowLeft, Loader2, MapIcon, Save } from 'lucide-react';
import { Field, GeoJSONPolygon } from '@/types/field';
import PaddyMap from './PaddyMap';

const AddEditeField = ({ fieldId = "", isEdit = false }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ field_name?: string }>({});
  const [formData, setFormData] = useState<Field>({
    field_id: '',
    farmer_id: '',
    field_name: '',
    calculated_area_acres: 0.00,
    field_polygon: { type: "Polygon" as const, coordinates: [] },
    created_at: '',
    updated_at: '',
  });

  const validateFieldName = (value: string) => {
    if (!value.trim()) return "Field name is required";
    if (value.length > 100) return "Field name must be within 100 characters";
    return "";
  };

  const handleMapUpdate = (areaAcres: number, geoJson: GeoJSONPolygon) => {
    setFormData(prevData => ({ ...prevData, calculated_area_acres: areaAcres, field_polygon: geoJson }));
  };

  // Fetch the list of fields for the authenticated farmer 
  const fetchFields = async () => {
    try {
      if (isEdit) {
        setLoading(true);
        const response = await api.get(`/fields/${fieldId}`);

        if (response.status === 200) {
          console.log('API Response:', response.data[0]);
          const fieldData = response.data[0];
          setFormData(fieldData);
          console.log('Loaded Field:', fieldData);
        }
      }

    } catch (err: unknown) {
      console.log('Error when getting Field data');
      console.log(err);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFields();
  }, []);


  //#region Add new Field
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(formData);

    if (formData.field_polygon.coordinates.length < 1) {
      toast.error("Please draw your field on the map first.");
      return;
    }

    if (formData.field_name.length < 1) {
      toast.error("Please Enter field name.");
      alert("Please Enter a name");
      return;
    }

    if (formData.calculated_area_acres === 0) {
      toast.error("Field cannot be 0 Acres");
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/fields/${fieldId}`, formData);
        toast.success("Field updated!");
      } else {
        await api.post('/fields', formData);
        toast.success("Field successfully created!");
      }
      router.push('/en/dashboard/fields');
    } catch (err: unknown) {
      const errorMsg = "Error saving field";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };
  //#endregion



  return (
    <div className=" mx-auto space-y-6 animate-in fade-in duration-500 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full transition">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Edit Paddy Field" : "Add New Paddy Field"}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Form Inputs */}
        <div className="md:col-span-1 space-y-4">
          <div className="glass-widget p-6 space-y-4">

            {/* Field name */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Field Name
              </label>

              <input
                type="text"
                className={`w-full px-4 py-2 border rounded-xl outline-none transition-all ${errors.field_name
                  ? "border-red-500 ring-1 ring-red-500"
                  : "border-gray-200 focus:ring-2 focus:ring-aswenna-green"
                  }`}
                placeholder="e.g., North Paddy Plot A"
                value={formData.field_name ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData({ ...formData, field_name: value });
                  setErrors((prev) => ({
                    ...prev,
                    field_name: validateFieldName(value),
                  }));
                }}
                maxLength={100}
              />

              {errors.field_name && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.field_name}
                </p>
              )}
            </div>

             {/* Main Area Display */}
            <div className="p-4 bg-aswenna-green/5 rounded-xl border border-aswenna-green/10">

              <label className="block text-xs font-bold text-aswenna-green uppercase mb-1">
                Calculated Area
              </label>

              <div className="flex items-end gap-2">
                <span className="text-3xl font-black text-aswenna-navy">{Number(formData.calculated_area_acres).toFixed(4)}</span>
                <span className="text-sm font-bold text-gray-500 mb-1">Acres</span>
              </div>

              {/* Secondary Units */}
              <div className="mt-2 space-y-1 text-xs text-gray-500">

                {/* Perches */}
                <p>
                  {(
                    Number(formData.calculated_area_acres) * 160
                  ).toFixed(2)}
                  {' '}Perches
                </p>

                {/* Hectares */}
                <p>
                  {(
                    Number(formData.calculated_area_acres) * 0.404686
                  ).toFixed(4)}
                  {' '}Hectares
                </p>

              </div>

            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-aswenna-green hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Save className="w-5 h-5" />}
              {isEdit ? "Update Field" : "Save Field"}
            </button>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-800">
              Use the polygon tool on the map to trace the boundaries of your paddy field accurately.
            </p>
          </div>
        </div>

        {/* Right Side: Google Map Drawing Area */}
        <div className="md:col-span-2 min-h-[600px] rounded-2xl overflow-hidden border-2 border-gray-100 shadow-inner bg-gray-50 relative">
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 flex-col gap-2">
            <PaddyMap
              existingPolygon={formData.field_polygon} // Pass existing data for edit mode
              onFieldUpdate={handleMapUpdate} // Pass the handler function
            />
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddEditeField;