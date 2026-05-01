'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Loader2, Save, ArrowLeft, Camera, Trash2, Info, Gauge } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { Harvester } from '@/types/harvester';
import PriceandAvailability from './PriceandAvailability';

interface Props {
  harvesterId?: string;
  isEdit?: boolean;
}

export default function AddEditHarvester({ harvesterId, isEdit = false }: Props) {
  const t = useTranslations('Harvesters');
  const router = useRouter();
  const [loading, setLoading] = useState(isEdit ? true : false);
  const [saving, setSaving] = useState(false);

  const [HarvesterData, setHarvesterData] = useState<Harvester>({
    harvester_id: "",
    owner_id: "",
    is_active: true,
    model_name: '',
    description: '',
    capacity: 0,
  });

  const [previews, setPreviews] = useState<string[]>([]);

  //#region  Fetch data for Edit Mode
  const fetchHarvester = async () => {
    try {
      const res = await api.get(`/harvesters/${harvesterId}`);
      const data: Harvester = res.data[0]
      setHarvesterData({
        harvester_id: data.harvester_id,
        owner_id: data.owner_id,
        is_active: data.is_active,
        model_name: data.model_name,
        description: data.description,
        capacity: Number(data.capacity),
        HarvesterPricings: data.HarvesterPricings,
        HarvesterAvailabilities: data.HarvesterAvailabilities
      });
      console.log(data);
    } catch (err) {
      toast.error("Failed to load machine data");
      router.push('/en/dashboard/harvesters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEdit && harvesterId) {
      setLoading(true);
      fetchHarvester().finally(() => setLoading(false));
    }
  }, [harvesterId, isEdit]);
  //#endregion

  //#region  Handle Image Selection (Preview Only)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const newPreviews = filesArray.map(file => URL.createObjectURL(file));
      setPreviews(prev => [...prev, ...newPreviews]);
      // Note: You would store filesArray in HarvesterData.images for the real upload
    }
  };

  const removePreview = (index: number) => {
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };
  //#endregion

  //#region  Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      console.log(HarvesterData)
      if (HarvesterData.model_name.length === 0) {
        toast.error("Enter Harvester Model NO.");
        return;
      }

      toast.success("New harvester added to fleet!");
      // if (isEdit) {
      //   await api.put(`/harvesters/${harvesterId}`, HarvesterData);
      //   toast.success("Harvester updated successfully");
      // } else {
      //   await api.post('/harvesters', HarvesterData);
      //   toast.success("New harvester added to fleet!");
      // }

      //router.push('/en/dashboard/harvesters');
      //router.refresh();
    } catch (err: unknown) {
      toast.error("Operation failed");
    } finally {
      setSaving(false);
    }
  };
  //#endregion

  if (loading) return (
    <div className="h-96 flex items-center justify-center text-aswenna-green">
      <Loader2 className="animate-spin w-10 h-10" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full transition">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-aswenna-navy">
              {isEdit ? "Update Harvester" : "Add New Harvester"}
            </h1>
            <p className="text-sm text-gray-500">Manage your harvesting machinery fleet</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Section: Technical Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="glass-widget p-4 rounded-lg border border-aswenna-green/20 shadow-sm">

              <div className="flex items-center gap-2 text-aswenna-green border-b pb-2">
                <Info size={18} />
                <h2 className="font-bold uppercase tracking-wider text-xs">General Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Machine Model Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. JohnDeer AK47"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-aswenna-green outline-none"
                    value={HarvesterData.model_name}
                    onChange={e => setHarvesterData({ ...HarvesterData, model_name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    Capacity <span className="text-xs font-normal text-gray-400">(sq.ft per hour)</span>
                  </label>
                  <div className="relative">
                    <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      required
                      type="number"
                      placeholder="40000"
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-aswenna-green outline-none"
                      value={HarvesterData.capacity}
                      onChange={e => setHarvesterData({ ...HarvesterData, capacity: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description & Condition</label>
                <textarea
                  rows={4}
                  placeholder="Describe the machine's age, condition, and any special features..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-aswenna-green outline-none"
                  value={HarvesterData.description}
                  onChange={e => setHarvesterData({ ...HarvesterData, description: e.target.value })}
                />
              </div>
            </div>

            <PriceandAvailability HarvesterData={HarvesterData} onDataChange={fetchHarvester} />

          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full lg:w-max px-12 bg-aswenna-navy text-white py-4 rounded-2xl font-bold text-lg hover:bg-black transition-all shadow-xl flex items-center justify-center gap-3"
          >
            {saving ? <Loader2 className="animate-spin" /> : <Save />}
            {isEdit ? "Save Changes" : "Register Machine"}
          </button>
        </div>

        {/* Right Section: Image Upload & Previews */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">Machine Gallery</h3>
              <label className="cursor-pointer text-aswenna-green hover:underline text-sm font-bold flex items-center gap-1">
                <Camera size={16} /> Add Photos
                <input type="file" multiple className="hidden" accept="image/*" onChange={handleImageChange} />
              </label>
            </div>

            {previews.length === 0 ? (
              <div className="border-2 border-dashed border-gray-200 rounded-2xl h-48 flex flex-col items-center justify-center text-gray-400">
                <Camera size={40} className="mb-2 opacity-20" />
                <p className="text-xs">No images uploaded yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {previews.map((src, index) => (
                  <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border">
                    <img src={src} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePreview(index)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}