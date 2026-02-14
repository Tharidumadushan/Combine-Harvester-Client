"use client";

import { Harvester } from "@/types/harvester";
import {
    Calendar,
    Clock,
    Tractor,
    Banknote,
    ArrowRight
} from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";


interface Props {
    harvester: Harvester;
}

const BookingHarvesterListItem: React.FC<Props> = ({ harvester }) => {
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

                    <button
                        onClick={() =>
                            router.push(`/en/booking/harvesterdetails/${harvester.harvester_id}`)
                        }
                        className="flex-1 border border-gray-200 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
                    >
                        View Details
                    </button>

                    <button
                        onClick={() =>
                            router.push(`/en/booking/createnew/${harvester.harvester_id}`)
                        }
                        className="flex-1 bg-aswenna-green text-white py-3 rounded-xl font-semibold hover:opacity-90 transition flex items-center justify-center gap-2"
                    >
                        Book Now
                        <ArrowRight size={16} />
                    </button>

                </div>
            </div>
        </div>
    );
};

export default BookingHarvesterListItem;
