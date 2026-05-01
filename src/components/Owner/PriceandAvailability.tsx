'use client';

import React, { useState } from 'react';
import { Info, Plus, Pencil, Trash2, X, Clock, Banknote, Target } from 'lucide-react';
import { AvailabilityPoint, Harvester, HarvesterAvailability, HarvesterPricing, RateType } from '@/types/harvester';
import api from '@/services/api';
import { toast } from 'react-hot-toast';
import AddAvailabilitySlots from './AddAvailabililty';

interface PriceandAvailabilityProps {
    HarvesterData: Harvester;
    onDataChange: () => Promise<void>;
}

const PriceandAvailability: React.FC<PriceandAvailabilityProps> = ({ HarvesterData, onDataChange }) => {

    const [showPriceForm, setShowPriceForm] = useState<boolean>(false);
    const [priceData, setPriceData] = useState<Partial<HarvesterPricing>>({
        rate_type: 'PER_HOUR',
        price_per_unit: '',
        currency: 'LKR'
    });

    const handleEditPrice = (price: HarvesterPricing) => {
        setPriceData(price);
        setShowPriceForm(true);
    };

    // 1. ADD / UPDATE PRICING
    const handleSavePricing = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // If priceData is null, it's a "New" entry. 
            const payload = {
                pricing_id: priceData?.pricing_id,
                rate_type: priceData?.rate_type,
                price_per_unit: priceData?.price_per_unit,
                currency: 'LKR'
            };

            const res = await api.post(`/harvesters/${HarvesterData.harvester_id}/pricing`, payload);
            console.log(res)

            toast.success(priceData ? 'Pricing updated!' : 'Pricing added!');
            togglePricingForm();
            await onDataChange();
        } catch (error: unknown) {
            toast.error('Error saving pricing');
        }
    };

    // 2. DELETE PRICING
    const handleDeletePricing = async (pricingId: string) => {
        if (!confirm('Are you sure you want to remove this pricing rule?')) return;

        try {
            const res = await api.delete(`/harvesters/pricing/${pricingId}`);
            toast.success('Pricing removed');
            await onDataChange();
        } catch (error: unknown) {
            toast.error('Failed to delete pricing');
        }
    };

    //Toggle Forms & Reset Values
    const togglePricingForm = () => {
        if (showPriceForm) {
            setShowPriceForm(false);
            setPriceData({ pricing_id: undefined, rate_type: 'PER_HOUR', price_per_unit: '', currency: 'LKR' });
            return;
        }
        setShowPriceForm(!showPriceForm)

    };

    return (
        <div className="space-y-8">

            {/* --- AVAILABILITY SECTION --- */}
            <AddAvailabilitySlots HarvesterData={HarvesterData} onDataChange={onDataChange} />
            

            {/* --- PRICING SECTION --- */}
            <section className="glass-widget p-4 rounded-lg border border-aswenna-green/20 shadow-sm">
                <div className="flex items-center justify-between border-b border-aswenna-green pb-2 mb-4">
                    <div className="flex items-center gap-2 text-aswenna-green">
                        <Banknote size={18} />
                        <h2 className="font-bold uppercase tracking-wider text-xs">Pricing</h2>
                    </div>
                    <button
                        type="button"
                        onClick={() => { togglePricingForm() }}
                        className="flex items-center gap-1 text-[10px] bg-aswenna-green text-white px-2 py-1 rounded hover:bg-aswenna-navy transition-colors"
                    >
                        {showPriceForm ? <X size={12} /> : <Plus size={12} />}
                        {showPriceForm ? "Cancel" : "Add New"}
                    </button>
                </div>

                {/* Collapsible Form */}
                {showPriceForm && (
                    <div className="mb-6 p-4 bg-white/50 border border-dashed border-aswenna-green/30 rounded-lg animate-in slide-in-from-top duration-1000">
                        <h3 className="text-xs font-semibold mb-3 text-aswenna-navy">
                            {priceData ? "Edit Pricing Plan" : "Add New Rate"}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {/* 1. Bind Select for Rate Type */}
                            <select
                                className="text-xs p-2 border rounded"
                                value={priceData?.rate_type}
                                onChange={(e) => setPriceData({ ...priceData, rate_type: e.target.value as RateType })}
                            >
                                <option>Select a Type</option>
                                <option value="PER_AREA">Per Area</option>
                                <option value="PER_HOUR">Per Hour</option>
                            </select>

                            {/* 2. Bind Input for Price */}
                            <input
                                type="number"
                                className="text-xs p-2 border rounded"
                                placeholder="Price (LKR)"
                                value={priceData?.price_per_unit}
                                onChange={(e) => setPriceData({ ...priceData, price_per_unit: e.target.value })}
                            />

                            <input
                                type="text"
                                className="text-xs p-2 border rounded bg-gray-100"
                                value="LKR"
                                disabled
                            />
                        </div>

                        <button
                            type="button"
                            className="mt-3 w-full bg-aswenna-green text-white text-xs py-2 rounded font-bold uppercase"
                            onClick={handleSavePricing}
                        >
                            {priceData ? "Update Pricing" : "Save Rate"}
                        </button>
                    </div>
                )}

                {/* Price List */}
                <div className="space-y-2">
                    {HarvesterData.HarvesterPricings?.length ? (
                        HarvesterData.HarvesterPricings.map((price) => (
                            <div key={price.pricing_id} className="flex items-center justify-between bg-white p-3 rounded-md shadow-sm border-l-4 border-aswenna-gold">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-gray-400 uppercase font-bold">{price.rate_type.replace('_', ' ')}</span>
                                    <span className="text-sm font-bold text-aswenna-navy">{price.currency} {price.price_per_unit}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => handleEditPrice(price)} className="text-aswenna-navy hover:text-aswenna-green"><Pencil size={14} /></button>
                                    <button type="button" onClick={() => handleDeletePricing(price.pricing_id)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex items-center gap-2 text-gray-400 italic text-xs py-4">
                            <Info size={14} /> No pricing models defined.
                        </div>
                    )}
                </div>
            </section>

        </div>
    );
};

export default PriceandAvailability;