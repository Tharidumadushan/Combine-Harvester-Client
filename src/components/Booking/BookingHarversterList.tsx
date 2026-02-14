'use client';
import api from "@/services/api";
import { Field } from "@/types/field";
import { Harvester } from "@/types/harvester";
import { AlertCircle, ArrowLeft, Loader2, MapIcon, Book, Plus, TractorIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import BookingHarversterListItem from "./BookingHarversterListItem";

const BookingHarvesterList: React.FC = () => {

    const [Harvesters, setHarvesters] = useState<Harvester[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const [search, setSearch] = useState("");
    const [rateType, setRateType] = useState<string>("ALL");
    const [maxPrice, setMaxPrice] = useState<number | null>(null);
    const [selectedDate, setSelectedDate] = useState<string>("");
    const [showFilters, setShowFilters] = useState(false);


    // Fetch the list of Harvesters for the authenticated farmer 
    const fetchHarvesters = async () => {
        try {
            setLoading(true);
            const response = await api.get<Harvester[]>('/Harvesters');
            setHarvesters(response.data);
            console.log(Harvesters);
        } catch (err: unknown) {
            setError('Failed to load your paddy Harvesters. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHarvesters();
    }, []);

    const filteredHarvesters = Harvesters.filter((harvester) => {
        const matchesSearch =
            harvester.model_name.toLowerCase().includes(search.toLowerCase());

        const matchesRate =
            rateType === "ALL" ||
            harvester.HarvesterPricings?.some(
                (p) => p.rate_type === rateType
            );

        const matchesPrice =
            !maxPrice ||
            harvester.HarvesterPricings?.some(
                (p) => Number(p.price_per_unit) <= maxPrice
            );

        const matchesDate =
            !selectedDate ||
            harvester.HarvesterAvailabilities?.some((a) => {
                const start = new Date(a.availability_range[0].value);
                return start.toISOString().split("T")[0] === selectedDate;
            });

        return matchesSearch && matchesRate && matchesPrice && matchesDate;
    });


    //#region  Delete
    const handleDelete = async (fieldId: string) => {
        if (!confirm('Are you sure you want to delete this field? This action cannot be undone.')) return;

        try {
            await api.delete(`/Harvesters/${fieldId}`);
            //setHarvesters(Harvesters.filter(f => f.field_id !== fieldId));
        } catch (err) {
            alert('Error deleting field. It might be linked to an active booking.');
        }
    };

    //#endregion

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center max-h-[600px]">
                <Loader2 className="w-10 h-10 animate-spin text-aswenna-green" />
                <p className="mt-4 text-gray-500">Retrieving field data...</p>
            </div>
        );
    }


    return (
        <div className='flex-grow p-4 md:p-8 bg-[url("/paddy-bg-soft2.jpeg")]'>
            <div className="max-w-6xl rounded-xl mx-auto p-4 bg-gray- ">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full transition">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Available Harvester List
                        </h1>
                    </div>
                </div>

                {/* FILTER PANEL */}
                <div className="mt-6 bg-white/90 backdrop-blur-md border border-gray-200 rounded-2xl shadow-sm p-4">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="font-bold text-gray-800">Filter Harvesters</h2>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="text-sm text-aswenna-green font-semibold"
                        >
                            {showFilters ? "Hide" : "Show"}
                        </button>
                    </div>

                    {showFilters && (
                        <div className="grid gap-4 md:grid-cols-2">

                            {/* Search */}
                            <input
                                type="text"
                                placeholder="Search by model name..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full border rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-aswenna-green outline-none"
                            />

                            {/* Rate Type */}
                            <select
                                value={rateType}
                                onChange={(e) => setRateType(e.target.value)}
                                className="w-full border rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-aswenna-green outline-none"
                            >
                                <option value="ALL">All Rate Types</option>
                                <option value="PER_AREA">Per Area</option>
                                <option value="PER_HOUR">Per Hour</option>
                            </select>

                            {/* Max Price */}
                            <input
                                type="number"
                                placeholder="Max Price (LKR)"
                                value={maxPrice || ""}
                                onChange={(e) => setMaxPrice(Number(e.target.value))}
                                className="w-full border rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-aswenna-green outline-none"
                            />

                            {/* Date */}
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full border rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-aswenna-green outline-none"
                            />

                            {/* Reset Button */}
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setRateType("ALL");
                                    setMaxPrice(null);
                                    setSelectedDate("");
                                }}
                                className="col-span-full bg-gray-100 hover:bg-gray-200 text-sm font-semibold py-2 rounded-xl"
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>


                {/* Show error if have */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
                        <AlertCircle className="w-5 h-5" />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {/* Harvesters List */}
                <div className="grid gap-4 mt-8">
                    {filteredHarvesters.length > 0 ? (
                        filteredHarvesters.map((Harvester) => (<BookingHarversterListItem key={Harvester.harvester_id} harvester={Harvester} />))
                    ) : (
                        <div className="text-center py-20 glass-widget">
                            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <MapIcon className="w-8 h-8 text-gray-300" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">No Harvesters found</h3>
                            <p className="text-sm text-gray-500 max-w-xs mx-auto mt-2">
                                Once saved your Harvesters are showing here. or Please reset the Filters
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>

    )
}

export default BookingHarvesterList;