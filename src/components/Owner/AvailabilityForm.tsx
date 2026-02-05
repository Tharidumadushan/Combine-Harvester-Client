'use client';

import { AutoSplitParams, AvailabilityPoint, HarvesterAvailability } from "@/types/harvester";
import { Dispatch, SetStateAction, useState } from "react";
import { Clock, Scissors, Sparkles } from "lucide-react";

// Extending the interface to support the new UI requirements
interface AvailabilityFormProps {
    handleSaveChange: (e: React.FormEvent) => Promise<void>;
    setData: Dispatch<SetStateAction<Partial<HarvesterAvailability & AutoSplitParams>>>;
    Data: Partial<HarvesterAvailability & AutoSplitParams>;
}

const AvailabilityForm: React.FC<AvailabilityFormProps> = ({ setData, Data, handleSaveChange }) => {

    //#region Helpers
    const updateRangeValue = (index: 0 | 1, val: string) => {
        const currentRange = Data.availability_range || [
            { value: '', inclusive: true },
            { value: '', inclusive: false }
        ];

        const newRange = [...currentRange] as [AvailabilityPoint, AvailabilityPoint];
        newRange[index] = { ...newRange[index], value: val };

        setData({ ...Data, availability_range: newRange });
    };

    const formatISOToLocal = (isoString: string | undefined) => {
        if (!isoString) return "";
        return isoString.slice(0, 16);
    };

    // Helper to update specific auto-split fields
    const updateAutoSplitField = (field: string, value: unknown) => {
        setData({ ...Data, [field]: value });
    };
    //#endregion

    return (
        <div className="mb-6 p-5 bg-white border border-dashed border-aswenna-green/30 rounded-2xl shadow-sm animate-in slide-in-from-top duration-300">
            
            {/* Header with Auto-Split Toggle */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-aswenna-navy flex items-center gap-2">
                    <Clock size={14} className="text-aswenna-green" />
                    {Data.availability_id ? "Edit Availability Slot" : "Add New Availability"}
                </h3>

                {/* --- MODERN TOGGLE --- */}
                <label className="flex items-center gap-2 cursor-pointer group">
                    <span className="text-[10px] font-bold text-gray-400 group-hover:text-aswenna-green transition-colors uppercase">
                        Auto-Split Slots
                    </span>
                    <button
                        type="button"
                        onClick={() => updateAutoSplitField('is_auto_split', !Data.is_auto_split)}
                        className={`relative w-10 h-5 rounded-full transition-colors duration-300 ${Data.is_auto_split ? 'bg-aswenna-green' : 'bg-gray-200'}`}
                    >
                        <div className={`absolute top-1 left-1 bg-white w-3 h-3 rounded-full transition-transform duration-300 transform ${Data.is_auto_split ? 'translate-x-5' : 'translate-x-0'} shadow-sm`} />
                    </button>
                </label>
            </div>

            {/* Standard Date Range Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Overall Start</label>
                    <input
                        type="datetime-local"
                        className="w-full text-xs p-2.5 border rounded-xl focus:ring-2 ring-aswenna-green/10 outline-none"
                        value={formatISOToLocal(Data.availability_range?.[0]?.value)}
                        onChange={(e) => updateRangeValue(0, e.target.value)}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-1">Overall End</label>
                    <input
                        type="datetime-local"
                        className="w-full text-xs p-2.5 border rounded-xl focus:ring-2 ring-aswenna-green/10 outline-none"
                        value={formatISOToLocal(Data.availability_range?.[1]?.value)}
                        onChange={(e) => updateRangeValue(1, e.target.value)}
                    />
                </div>
            </div>

            {/* --- CONDITIONAL AUTO-SPLIT CONFIGURATION --- */}
            {Data.is_auto_split && (
                <div className="p-4 bg-aswenna-green/5 rounded-xl border border-aswenna-green/10 space-y-4 animate-in zoom-in duration-300 mb-4">
                    <div className="flex items-center gap-2 text-aswenna-green">
                        <Sparkles size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Split Configuration</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-aswenna-navy uppercase mt-1 ml-1 flex items-center gap-1">
                                <Scissors size={10} /> Slot Duration (Hrs)
                            </label>
                            <input
                                type="number"
                                className="w-full text-xs p-2 border rounded-lg"
                                placeholder="6"
                                value={Data.split_hours || 6}
                                onChange={(e) => updateAutoSplitField('split_hours', parseInt(e.target.value))}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-aswenna-navy uppercase ml-1">Daily Start Time</label>
                            <input
                                type="time"
                                className="w-full text-xs p-2 border rounded-lg"
                                value={Data.day_active_start || "06:00"}
                                onChange={(e) => updateAutoSplitField('day_active_start', e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-aswenna-navy uppercase ml-1">Daily End Time</label>
                            <input
                                type="time"
                                className="w-full text-xs p-2 border rounded-lg"
                                value={Data.day_active_end || "18:00"}
                                onChange={(e) => updateAutoSplitField('day_active_end', e.target.value)}
                            />
                        </div>
                    </div>
                    <p className="text-[9px] text-gray-500 italic">
                        * Splits the {Data.split_hours || 'x'}-hour slots between {Data.day_active_start} and {Data.day_active_end} across the date range.
                    </p>
                </div>
            )}

            <button
                type='button'
                onClick={handleSaveChange}
                className="w-full bg-aswenna-green hover:bg-aswenna-navy text-white text-xs py-3 rounded-xl font-bold uppercase transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
            >
                {Data.is_auto_split && <Sparkles size={14} />}
                {Data.availability_id ? "Update Slot" : Data.is_auto_split ? "Generate Multiple Slots" : "Save Availability"}
            </button>
        </div>
    );
};

export default AvailabilityForm;