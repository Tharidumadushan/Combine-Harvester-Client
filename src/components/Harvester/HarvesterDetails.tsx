'use client';

import React, { useEffect, useState } from "react";
import api from "@/services/api";
import { Harvester, HarvesterPricing, HarvesterAvailability, RateType } from "@/types/harvester";
import { Field } from "@/types/field";
import toast from "react-hot-toast";
import {
    Clock, Banknote, Info, MapPin,
    Settings, CheckCircle, XCircle,
    Plus, Pencil, Trash2, ChevronLeft,
    ChevronRight, Camera,
    Book,
    ArrowLeft
} from "lucide-react";
import Availability from "./Availability";
import { useRouter } from "next/navigation";

interface HarvesterDetailsProps {
    HarvesterId: string;
}

const HarvesterDetails: React.FC<HarvesterDetailsProps> = ({ HarvesterId }) => {
    // --- STATE MANAGEMENT ---
    const [loading, setLoading] = useState<boolean>(true);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [HarvesterData, setHarvesterData] = useState<Harvester | null>(null);
    const Router = useRouter();


    // Dummy Images (Replace with your actual data logic)
    const images = [
        "https://blog.machinefinder.com/wp-content/uploads/2019/07/tseries-combine-r2C001197-1024x576.jpg",
        "https://roboticsandautomationnews.com/wp-content/uploads/2025/04/deere-x9-combine-1-768x432.jpeg"
    ];

    // --- DATA FETCHING ---
    const fetchHarvester = async () => {
        try {
            const res = await api.get(`/harvesters/${HarvesterId}`);
            // Backend returns an array [data]
            const data: Harvester = res.data[0];
            setHarvesterData(data);
        } catch (err) {
            toast.error("Failed to load machine data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHarvester();
    }, [HarvesterId]);


    if (loading) return <div className="p-10 text-center text-aswenna-navy animate-pulse">Loading Harvester Details...</div>;
    if (!HarvesterData) return <div className="p-10 text-center">Harvester not found.</div>;

    return (
        <div className="max-w-6xl mx-auto pb-20 bg-gray-50/50">
            {/* 1. TOP HEADER NAVIGATION (Mobile Friendly) */}
            <div className="sticky top-0 z-30 backdrop-blur-md  p-4 flex items-center justify-between">
                <button onClick={() => Router.back()} className="p-2 hover:bg-gray-100 rounded-full transition">
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">
                            {HarvesterData.model_name}
                        </h1>
                <div className="flex items-center gap-2">
                    {HarvesterData.is_active ?
                        <span className="flex items-center gap-1 text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold uppercase"><CheckCircle size={10} /> Active</span> :
                        <span className="flex items-center gap-1 text-[10px] bg-red-100 text-red-700 px-2 py-1 rounded-full font-bold uppercase"><XCircle size={10} /> Inactive</span>
                    }
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 md:p-6">

                {/* 2. IMAGE GALLERY SECTION (Left Column) */}
                <div className="lg:col-span-7 space-y-4">
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-aswenna-navy shadow-xl">
                        <img
                            src={images[activeImageIndex]}
                            className="w-full h-full object-cover transition-opacity duration-500"
                            alt="Harvester"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />

                        {/* Image Nav Overlay */}
                        <div className="absolute bottom-4 left-4 flex gap-2">
                            {images.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveImageIndex(i)}
                                    className={`h-1.5 rounded-full transition-all ${activeImageIndex === i ? 'w-8 bg-white' : 'w-2 bg-white/50'}`}
                                />
                            ))}
                        </div>
                        <button className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 backdrop-blur-sm p-2 rounded-full text-white">
                            <Camera size={18} />
                        </button>
                    </div>

                    {/* Machine Basic Info */}
                    <div className="bg-white p-6 rounded-2xl border shadow-sm">
                        <div className="flex  justify-between">
                            <button
                                onClick={() => Router.push(`/en/booking/createnew/${HarvesterId}`)}
                                className="flex items-center gap-2 bg-aswenna-green text-white px-4 py-2 rounded-xl font-bold hover:bg-aswenna-green/90 transition shadow-sm">
                                <Book className="w-5 h-5" /> Book Now
                            </button>
                        </div>
                        <p className="text-gray-500 text-sm mt-2 leading-relaxed">{HarvesterData.description}</p>


                        <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t">
                            <div>
                                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Capacity</p>
                                <p className="text-lg font-bold text-aswenna-green">{HarvesterData.capacity} <span className="text-xs text-gray-400">Acres/Day</span></p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Machine ID</p>
                                <p className="text-xs font-mono text-gray-600 truncate">{HarvesterData.harvester_id}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. SETTINGS & PRICING SECTION (Right Column) */}
                <div className="lg:col-span-5 space-y-6">

                    {/* PRICING WIDGET */}
                    <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                        <div className="bg-aswenna-green/5 p-4 border-b flex justify-between items-center">
                            <h2 className="flex items-center gap-2 text-aswenna-navy font-bold text-sm uppercase">
                                <Banknote size={18} className="text-aswenna-green" /> Pricing Rules
                            </h2>
                        </div>

                        <div className="p-4">
                            {/* Price List */}
                            <div className="space-y-3">
                                {HarvesterData.HarvesterPricings?.length ? (
                                    HarvesterData.HarvesterPricings.map((price) => (
                                        <div key={price.pricing_id} className="group flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-aswenna-green/30 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-aswenna-green/10 flex items-center justify-center text-aswenna-green">
                                                    <Banknote size={14} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase leading-none mb-1">{price.rate_type.replace('_', ' ')}</p>
                                                    <p className="text-sm font-bold text-aswenna-navy">{price.currency} {parseFloat(price.price_per_unit).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-6 text-gray-400 text-xs italic">No pricing models set yet.</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* AVAILABILITY WIDGET (Attractive Timeline Version) */}
                    <Availability Availabilities={HarvesterData.HarvesterAvailabilities} />

                </div>
            </div>
        </div>
    );
};

export default HarvesterDetails;