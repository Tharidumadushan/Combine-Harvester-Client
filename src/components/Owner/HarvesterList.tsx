'use client';
import api from "@/services/api";
import { Field } from "@/types/field";
import { Harvester } from "@/types/harvester";
import { AlertCircle, ArrowLeft, Loader2, MapIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const HarvesterList: React.FC = () => {
    

    const [Harvesters, setHarvesters] = useState<Harvester[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    // Fetch the list of Harvesters for the authenticated farmer 
    const fetchHarvesters = async () => {
        try {
            setLoading(true);
            const response = await api.get<Harvester[]>('/Harvesters/my');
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

    console.log(Harvesters);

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
            <div className="max-w-8xl h-screen">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full transition">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900">
                            My Harvester List
                        </h1>
                    </div>
                    <button
                        onClick={() => router.push('/en/dashboard/harvesters/new')}
                        className="flex items-center gap-2 bg-aswenna-green text-white px-4 py-2 rounded-xl font-bold hover:bg-aswenna-green/90 transition shadow-sm"
                    >
                        <Plus className="w-5 h-5" /> Add New Harvester
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
                        <AlertCircle className="w-5 h-5" />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {/* Harvesters List */}
                <div className="grid gap-4 mt-8">
                    {Harvesters.length > 0 ? (
                        Harvesters.map((Harvester) => (
                            <div
                                key={Harvester.harvester_id}
                                className="glass-widget p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-aswenna-green/30 transition-all"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-aswenna-green/10 rounded-xl">
                                        <MapIcon className="w-6 h-6 text-aswenna-green" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{Harvester.model_name}</h3>
                                        <p className="text-xs text-gray-500">
                                            Area: <span className="font-bold text-aswenna-navy">{Harvester.description} Acres   |</span>
                                            <span className="ml-3 font-bold text-aswenna-navy"> {Harvester.capacity} SqM</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    <button
                                        onClick={() => router.push(`/en/dashboard/harvesters/edit/${Harvester.harvester_id}`)}
                                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                                    >
                                        <Pencil className="w-4 h-4" /> Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(Harvester.harvester_id)}
                                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-red-100 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition"
                                    >
                                        <Trash2 className="w-4 h-4" /> Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-20 glass-widget">
                            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <MapIcon className="w-8 h-8 text-gray-300" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">No Harvesters saved yet</h3>
                            <p className="text-sm text-gray-500 max-w-xs mx-auto mt-2">
                                Once saved your filds are showing here.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>

    )
}

export default HarvesterList;