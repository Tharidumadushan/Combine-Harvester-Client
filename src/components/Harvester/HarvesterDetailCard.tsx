"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Harvester } from "@/types/harvester";
import { Book } from "lucide-react";

interface HarvesterDetailCardProps {
    Harvester: Harvester;
}
const HarvesterDetailCard: React.FC<HarvesterDetailCardProps> = ({Harvester}) => {
    const Router = useRouter();
    return (
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">

            {/* =====HEADER ACTIONS======*/}
            <div className="flex items-start justify-between gap-4 flex-wrap">

                <div>
                    {/* Brand + Model */}
                    <div className="flex items-center gap-2 flex-wrap">
                        <h1 className="text-2xl font-black text-aswenna-navy">{Harvester.brand} {Harvester.model_name}</h1>
                        {/* Active Badge */}
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
                    ${Harvester.is_active? 'bg-green-100 text-green-700': 'bg-red-100 text-red-700'}`}>
                            {Harvester.is_active? 'Available': 'Unavailable'}
                        </span>
                    </div>
                    {/* Description */}
                    <p className="text-gray-500 text-sm mt-3 leading-relaxed max-w-3xl">{Harvester.description || 'No description available.'}</p>
                </div>

                {/* Book Button */}
                <button
                    onClick={() => Router.push(`/en/booking/createnew/${Harvester.harvester_id}`)}
                    className="flex items-center gap-2 bg-aswenna-green text-white px-5 py-3 rounded-2xl font-bold hover:bg-aswenna-green/90 transition shadow-md hover:shadow-lg"
                >
                    <Book className="w-5 h-5" />Book Now</button>
            </div>

            {/*======QUICK STATS======= */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Capacity */}
                <div className="bg-aswenna-green/5 rounded-2xl p-4 border border-aswenna-green/10">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Capacity</p>
                    <p className="text-2xl font-black text-aswenna-green mt-1">{Number(Harvester.acres_per_hour || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-1">Acres / Hour</p>
                </div>

                {/* Engine HP */}
                <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Engine Power</p>
                    <p className="text-2xl font-black text-orange-600 mt-1">{Harvester.engine_hp || '--'}</p>
                    <p className="text-xs text-gray-500 mt-1">Horse Power</p>
                </div>

                {/* Header Width */}
                <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Header Width</p>
                    <p className="text-2xl font-black text-blue-600 mt-1">{Number(Harvester.header_width_feet || 0).toFixed(1)}</p>
                    <p className="text-xs text-gray-500 mt-1">Feet</p>
                </div>

                {/* Rating */}
                <div className="bg-yellow-50 rounded-2xl p-4 border border-yellow-100">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Rating</p>
                    <p className="text-2xl font-black text-yellow-600 mt-1">{Number(Harvester.average_rating || 0).toFixed(1)}</p>
                    <p className="text-xs text-gray-500 mt-1">User Rating</p>
                </div>
            </div>

            {/*=======DETAILS GRID========= */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t">
                {/* Left Column */}
                <div className="space-y-4">

                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Supported Crops</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {Harvester.supported_crops?.map((crop) => (
                                <span key={crop} className="px-3 py-1 bg-aswenna-green/10 text-aswenna-green text-xs rounded-full font-semibold">
                                    {crop}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Terrain Type</p>
                        <p className="text-sm font-semibold text-gray-700 mt-1">{Harvester.terrain_type || '--'}</p>
                    </div>

                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Fuel Type</p>
                        <p className="text-sm font-semibold text-gray-700 mt-1">{Harvester.fuel_type || '--'}</p>
                    </div>

                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Manufacture Year</p>
                        <p className="text-sm font-semibold text-gray-700 mt-1">{Harvester.manufacture_year || '--'}</p>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Current District</p>
                        <p className="text-sm font-semibold text-gray-700 mt-1">{Harvester.current_district || '--'}</p>
                    </div>

                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Service Radius</p>
                        <p className="text-sm font-semibold text-gray-700 mt-1">{Harvester.service_radius_km || '--'} km</p>
                    </div>

                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Operator Included</p>
                        <p className={`text-sm font-bold mt-1 ${Harvester.operator_included? 'text-green-600': 'text-red-500'}`}>
                            {Harvester.operator_included? 'Yes': 'No'}
                        </p>
                    </div>

                    <div>
                        <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Transport Available</p>
                        <p className={`text-sm font-bold mt-1 ${Harvester.transport_available? 'text-green-600': 'text-red-500'}`}>
                            {Harvester.transport_available? 'Available': 'Not Available'}
                        </p>
                    </div>
                </div>
            </div>

            {/* =========FOOTER======== */}
            <div className="pt-5 border-t flex flex-wrap items-center justify-between gap-4">
                {/* Contact */}
                <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Contact Number</p>
                    <p className="text-sm font-bold text-aswenna-navy mt-1">{Harvester.contact_number || '--'}</p>
                </div>

                {/* Jobs */}
                <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Completed Jobs</p>
                    <p className="text-lg font-black text-aswenna-green mt-1">{Harvester.completed_jobs || 0}</p>
                </div>

                {/* Machine ID */}
                <div className="max-w-[220px]">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Machine ID</p>
                    <p className="text-xs font-mono text-gray-500 truncate mt-1">{Harvester.harvester_id}</p>
                </div>
            </div>
        </div>
    )

}

export default HarvesterDetailCard;