'use client';

import React, { useEffect, useState } from "react";
import api from "@/services/api";
import { Field } from "@/types/field";
import { Harvester, HarvesterAvailability, HarvesterPricing } from "@/types/harvester";
import toast from "react-hot-toast";
import {
    Calendar, Map, CheckCircle2, ChevronRight,
    ArrowRight, Info, Wallet, Tractor
} from "lucide-react";

interface CreateNewBookingProps {
    HarvesterId: string;
}

const CreateNewBooking: React.FC<CreateNewBookingProps> = ({ HarvesterId }) => {
    // --- DATA STATES ---
    const [loading, setLoading] = useState<boolean>(true);
    const [HarvesterData, setHarvesterData] = useState<Harvester | null>(null);
    const [fieldData, setFieldData] = useState<Field[]>([]);

    // --- SELECTION STATES ---
    const [selectedSlot, setSelectedSlot] = useState<HarvesterAvailability | null>(null);
    const [selectedField, setSelectedField] = useState<Field | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 1. State for the filter (defaults to empty or today)
    const [filterDate, setFilterDate] = useState<string>("");

    // 2. Filter the availability data based on the selected date
    const filteredSlots = HarvesterData?.HarvesterAvailabilities?.filter((slot) => {
        if (!filterDate) return true; // Show all if no date is picked

        const slotStartDate = new Date(slot.availability_range[0].value).toLocaleDateString('en-CA');
        return slotStartDate === filterDate;
    });

    // 3. Helper to format the time for the button (e.g., "06:00 AM - 08:00 AM")
    const formatTimeRange = (range: any) => {
        const start = new Date(range[0].value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const end = new Date(range[1].value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return `${start} - ${end}`;
    };

    // --- FETCH DATA ---
    const fetchData = async () => {
        try {
            const [hRes, fRes] = await Promise.all([
                api.get(`/harvesters/${HarvesterId}`),
                api.get<Field[]>('/fields')
            ]);
            setHarvesterData(hRes.data[0]);
            setFieldData(fRes.data);
        } catch (err) {
            toast.error("Failed to load booking data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [HarvesterId]);

    // --- CALCULATIONS ---
    // Finding the PER_AREA rate to calculate cost
    const pricingRule = HarvesterData?.HarvesterPricings?.find(p => p.rate_type === 'PER_AREA');
    const calculatedCost = (selectedField && pricingRule) ? selectedField.calculated_area_acres * parseFloat(pricingRule.price_per_unit) : 0;



    //#region  --- SUBMISSION ---
    const handleCreateBooking = async () => {
        if (!selectedSlot || !selectedField || !pricingRule) return;

        setIsSubmitting(true);
        try {
            const payload = {
                harvester_id: HarvesterId,
                field_id: selectedField.field_id,
                pricing_id: pricingRule.pricing_id,
                // Sending the range exactly as received from backend for compatibility
                booking_time_range: selectedSlot.availability_range,
                time_slot_id: selectedSlot.availability_id,
                calculated_cost: calculatedCost,
            };

            await api.post('/bookings', payload);
            toast.success("Booking request sent to owner!");
            // Redirect or Refresh logic here
        } catch (err: unknown) {
            toast.error("Booking failed");
        } finally {
            setIsSubmitting(false);
        }
    };
    //#endregion

    if (loading) return <div className="p-10 text-center animate-pulse">Loading machine & field data...</div>;

    return (
        <div className="max-w-3xl mx-auto p-4 space-y-8 pb-32">

            {/* --- HEADER --- */}
            <div className="text-center space-y-2">
                <div className="inline-flex p-3 rounded-2xl bg-aswenna-green/10 text-aswenna-green mb-2">
                    <Tractor size={32} />
                </div>
                <h1 className="text-2xl font-bold text-aswenna-navy">Book {HarvesterData?.model_name}</h1>
                <p className="text-gray-400 text-sm italic">Request a harvest slot for your field</p>
            </div>

            {/* --- STEP 1: SELECT TIME SLOT --- */}
            <section className="glass-widget overflow-hidden rounded-3xl border border-aswenna-green/10 shadow-sm bg-white">
                {/* Header */}
                <div className="bg-aswenna-navy p-4 flex items-center justify-between">
                    <h2 className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                        <Calendar size={16} /> 1. Select Available Slot
                    </h2>
                    {selectedSlot && <CheckCircle2 size={16} className="text-aswenna-green" />}
                </div>

                {/* Date Filter Input */}
                <div className="p-4 border-b border-gray-50 bg-gray-50/30">
                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Filter by Day</label>
                    <input
                        type="date"
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:ring-2 ring-aswenna-green/20 outline-none transition-all"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                    />
                </div>

                {/* Scrollable Slot List */}
                <div className="p-4 max-h-[320px] overflow-y-auto space-y-3 custom-scrollbar">
                    {filteredSlots && filteredSlots.length > 0 ? (
                        filteredSlots.map((slot) => {
                            const isSelected = selectedSlot?.availability_id === slot.availability_id;
                            return (
                                <button
                                    key={slot.availability_id}
                                    type="button" // Important to prevent form submission
                                    onClick={() => setSelectedSlot(slot)}
                                    className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all group ${isSelected
                                            ? 'border-aswenna-green bg-aswenna-green/5 shadow-md shadow-aswenna-green/5'
                                            : 'border-gray-50 hover:border-aswenna-green/20 bg-white'
                                        }`}
                                >
                                    <div className="text-left">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase group-hover:text-aswenna-green transition-colors">
                                            {new Date(slot.availability_range[0].value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </p>
                                        <p className="text-sm font-bold text-aswenna-navy">
                                            {formatTimeRange(slot.availability_range)}
                                        </p>
                                    </div>

                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-aswenna-green border-aswenna-green' : 'border-gray-200'
                                        }`}>
                                        {isSelected && <CheckCircle2 size={14} className="text-white" />}
                                    </div>
                                </button>
                            );
                        })
                    ) : (
                        <div className="text-center py-10">
                            <div className="inline-flex p-3 rounded-full bg-gray-50 text-gray-300 mb-2">
                                <Info size={24} />
                            </div>
                            <p className="text-xs text-gray-400 italic">No slots available for the selected day.</p>
                            {filterDate && (
                                <button
                                    onClick={() => setFilterDate("")}
                                    className="text-aswenna-green text-[10px] font-bold mt-2 underline"
                                >
                                    CLEAR FILTER
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Scrollbar Styling */}
                <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
            background: #D4AF3722; 
            border-radius: 10px; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #D4AF37; }
    `}</style>
            </section>

            {/* --- STEP 2: SELECT FIELD --- */}
            <section className={`glass-widget rounded-3xl border border-aswenna-green/10 bg-white transition-opacity ${!selectedSlot ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                <div className="bg-aswenna-green/10 p-4 flex items-center justify-between rounded-t-3xl">
                    <h2 className="text-aswenna-navy text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                        <Map size={16} /> 2. Pick Your Field
                    </h2>
                    {selectedField && <CheckCircle2 size={16} className="text-aswenna-green" />}
                </div>

                <div className="p-4 space-y-3">
                    {fieldData.map((field) => {
                        const isSelected = selectedField?.field_id === field.field_id;
                        return (
                            <div
                                key={field.field_id}
                                onClick={() => setSelectedField(field)}
                                className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${isSelected ? 'border-aswenna-green bg-aswenna-green/5' : 'border-gray-50'
                                    }`}
                            >
                                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-aswenna-green">
                                    <Map size={24} />
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-aswenna-navy text-sm">{field.field_name}</p>
                                    <p className="text-[11px] text-gray-400">{field.calculated_area_acres} Acres</p>
                                </div>
                                {isSelected && <CheckCircle2 className="text-aswenna-green" size={20} />}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* --- STEP 3: SUMMARY & SUBMIT --- */}
            {selectedField && selectedSlot && (
                <section className="bg-aswenna-navy rounded-3xl p-6 text-white shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-aswenna-green">Booking Summary</h2>

                    <div className="space-y-4 mb-6">
                        <div className="flex justify-between items-end border-b border-white/10 pb-4">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase">Field Area</p>
                                <p className="text-xl font-bold">{selectedField.calculated_area_acres} <span className="text-xs font-normal">Acres</span></p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-400 uppercase">Rate</p>
                                <p className="text-sm font-bold">{pricingRule?.currency} {pricingRule?.price_per_unit} / Acre</p>
                            </div>
                        </div>

                        <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-aswenna-green/20 rounded-lg text-aswenna-green">
                                    <Wallet size={20} />
                                </div>
                                <span className="text-sm font-medium">Estimated Total</span>
                            </div>
                            <span className="text-2xl font-black text-aswenna-green">
                                LKR {calculatedCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={handleCreateBooking}
                        disabled={isSubmitting}
                        className="w-full bg-aswenna-green hover:bg-aswenna-green/90 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                    >
                        {isSubmitting ? "Processing..." : "CONFIRM BOOKING REQUEST"}
                        {!isSubmitting && <ArrowRight size={20} />}
                    </button>

                    <p className="text-[10px] text-center mt-4 text-gray-500 italic">
                        The owner will be notified to approve your request.
                    </p>
                </section>
            )}

        </div>
    );
}

export default CreateNewBooking;