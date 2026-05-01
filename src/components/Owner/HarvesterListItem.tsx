"use client";

import { Harvester } from "@/types/harvester";
import {
    Calendar,
    Clock,
    Tractor,
    Banknote,
    ArrowRight,
    Trash2,
    Pencil
} from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";


interface Props {
    harvester: Harvester;
    handleDelete: (fieldId: string)=>Promise<void>
}

const HarvesterListItem: React.FC<Props> = ({ harvester,handleDelete }) => {
    const router = useRouter();

    const pricing = harvester.HarvesterPricings?.[0];
    const nextAvailability = harvester.HarvesterAvailabilities?.[0];

    const nextDate = nextAvailability
        ? new Date(nextAvailability.availability_range[0].value)
        : null;

    return (
        <div className="glass-widget rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all">

            {/* Image Section */}
            <div className="relative">
                <div className="relative w-full h-100">
                    {/* <Image
                        src="/public/harvesting.webp"
                        alt="Harvester"
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority={false}
                    /> */}
                    <img
                        src="https://blog.machinefinder.com/wp-content/uploads/2019/07/tseries-combine-r2C001197-1024x576.jpg"
                        className="w-full h-full object-cover transition-opacity duration-500"
                        alt="Harvester"
                    />
                </div>

                {harvester.is_active && (
                    <span className="absolute top-3 right-3 bg-green-600 text-white text-xs px-3 py-1 rounded-full font-semibold shadow">
                        Available
                    </span>
                )}
            </div>

            {/* Content Section */}
            <div className="p-5 space-y-4">

                {/* Model */}
                <div>
                    <h3 className="text-lg font-bold text-gray-900">
                        {harvester.model_name}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                        {harvester.description}
                    </p>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">

                    {/* Price */}
                    {pricing && (
                        <div className="flex items-start gap-2">
                            <Banknote size={18} className="text-emerald-600 mt-1" />
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">
                                    Rate
                                </p>
                                <p className="font-semibold text-gray-800">
                                    {pricing.price_per_unit} {pricing.currency}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Capacity */}
                    <div className="flex items-start gap-2">
                        <Tractor size={18} className="text-amber-600 mt-1" />
                        <div>
                            <p className="text-xs text-gray-400 uppercase font-semibold">
                                Capacity
                            </p>
                            <p className="font-semibold text-gray-800">
                                {harvester.capacity}
                            </p>
                        </div>
                    </div>

                    {/* Next Available */}
                    {nextDate && (
                        <div className="flex items-start gap-2 col-span-2">
                            <Calendar size={18} className="text-blue-600 mt-1" />
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">
                                    Next Available
                                </p>
                                <p className="font-semibold text-gray-800">
                                    {nextDate.toLocaleDateString()} –{" "}
                                    {nextDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </p>
                            </div>
                        </div>
                    )}

                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t">

                    <button className="flex-1 btn-edit transition flex items-center justify-center"
                        onClick={() =>router.push(`/en/dashboard/harvesters/edit/${harvester.harvester_id}`)}
                    >
                        <Pencil className="w-4 h-4" />Edit
                    </button>

                    <button className="btn-delete flex-1 flex items-center justify-center  "
                        onClick={() => handleDelete(harvester.harvester_id)}
                    >
                       <Trash2 className="w-4 h-4" /> Delete
                    </button>
                </div>
            </div>
        </div>
    );

    //return(
    //<div
    //         key={Harvester.harvester_id}
    //         className="glass-widget p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-aswenna-green/30 transition-all"
    //     >
    //         <div className="flex items-center gap-4">
    //             <div className="p-3 bg-aswenna-green/10 rounded-xl">
    //                 <MapIcon className="w-6 h-6 text-aswenna-green" />
    //             </div>
    //             <div>
    //                 <h3 className="font-bold text-gray-900">{Harvester.model_name}</h3>
    //                 <p className="text-xs text-gray-500">
    //                     Area: <span className="font-bold text-aswenna-navy">{Harvester.description} Acres   |</span>
    //                     <span className="ml-3 font-bold text-aswenna-navy"> {Harvester.capacity} SqM</span>
    //                 </p>
    //             </div>
    //         </div>

    //         <div className="flex items-center gap-2 w-full sm:w-auto">
    //             <button
    //                 onClick={() => router.push(`/en/dashboard/harvesters/edit/${Harvester.harvester_id}`)}
    //                 className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
    //             >
    //                 <Pencil className="w-4 h-4" /> Edit
    //             </button>
    //             <button
    //                 onClick={() => handleDelete(Harvester.harvester_id)}
    //                 className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-red-100 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition"
    //             >
    //                 <Trash2 className="w-4 h-4" /> Delete
    //             </button>
    //         </div>
    //     </div>
    //)
};

export default HarvesterListItem;
