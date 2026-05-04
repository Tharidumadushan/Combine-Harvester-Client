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
    ArrowLeft,
    LayoutGrid,
    CreditCard
} from "lucide-react";
import Availability from "./AvailabilityCard";
import { useRouter } from "next/navigation";
import HarvesterDetailCard from "./HarvesterDetailCard";
import PricingCard from "./PricingCard";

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
                <button onClick={() => Router.push('/en/booking')} className="p-2 hover:bg-gray-100 rounded-full transition">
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

                {/* 2. IMAGE + Details SECTION (Left Column) */}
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
                    <HarvesterDetailCard Harvester={HarvesterData} />

                </div>

                {/* 3. SETTINGS & PRICING SECTION (Right Column) */}
                <div className="lg:col-span-5 space-y-6">
                    {/* PRICING WIDGET */}
                    <PricingCard HarvesterPricings={HarvesterData.HarvesterPricings} />

                    {/* AVAILABILITY WIDGET (Attractive Timeline Version) */}
                    <Availability Availabilities={HarvesterData.HarvesterAvailabilities} />
                </div>
            </div>
        </div>
    );
};

export default HarvesterDetails;