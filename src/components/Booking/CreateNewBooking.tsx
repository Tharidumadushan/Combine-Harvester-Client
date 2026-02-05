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
    const calculatedCost = (selectedField && pricingRule) ? selectedField.calculated_area_acres * parseFloat(pricingRule.price_per_unit): 0;

    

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
                calculated_cost: calculatedCost,
            };

            await api.post('/bookings', payload);
            toast.success("Booking request sent to owner!");
            // Redirect or Refresh logic here
        } catch (err: unknown) {
            toast.error( "Booking failed");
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
                <div className="bg-aswenna-navy p-4 flex items-center justify-between">
                    <h2 className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                        <Calendar size={16} /> 1. Select Available Slot
                    </h2>
                    {selectedSlot && <CheckCircle2 size={16} className="text-aswenna-green" />}
                </div>
                
                <div className="p-4 grid grid-cols-1 gap-3">
                    {HarvesterData?.HarvesterAvailabilities?.map((slot) => {
                        const isSelected = selectedSlot?.availability_id === slot.availability_id;
                        return (
                            <button
                                key={slot.availability_id}
                                onClick={() => setSelectedSlot(slot)}
                                className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                                    isSelected ? 'border-aswenna-green bg-aswenna-green/5' : 'border-gray-50 hover:border-gray-200'
                                }`}
                            >
                                <div className="text-left">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase">Availability Period</p>
                                    <p className="text-sm font-bold text-aswenna-navy">
                                        {new Date(slot.availability_range[0].value).toLocaleDateString()} → {new Date(slot.availability_range[1].value).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-aswenna-green border-aswenna-green' : 'border-gray-200'}`}>
                                    {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                                </div>
                            </button>
                        );
                    })}
                </div>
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
                                className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                                    isSelected ? 'border-aswenna-green bg-aswenna-green/5' : 'border-gray-50'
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