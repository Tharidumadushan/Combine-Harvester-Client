'use client';

import React, { useEffect, useState, useMemo } from 'react';
import api from '@/services/api';
import { Harvester } from '@/types/harvester';
import {
    Search,
    AlertCircle,
    Loader2,
    ArrowUpDown,
    Tractor,
    Calendar,
    Coins
} from 'lucide-react';

type SortKey = 'model_name' | 'capacity';

const getStatusColor = (isActive: boolean) => {
    return isActive
        ? 'bg-green-100 text-green-700'
        : 'bg-gray-100 text-gray-500';
};

const HarvesterList: React.FC = () => {

    const [harvesters, setHarvesters] = useState<Harvester[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('model_name');

    const fetchHarvesters = async () => {
        try {
            setLoading(true);
            const res = await api.get<Harvester[]>('/Harvesters');
            setHarvesters(res.data);
        } catch {
            setError('Failed to load harvesters');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHarvesters();
    }, []);

    // 🔷 Filter + Sort
    const processedHarvesters = useMemo(() => {
        let result = [...harvesters];

        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            result = result.filter(h =>
                h.model_name.toLowerCase().includes(search) ||
                h.description?.toLowerCase().includes(search)
            );
        }

        result.sort((a, b) => {
            if (sortKey === 'capacity') {
                return Number(a.capacity) - Number(b.capacity);
            }
            return a[sortKey].localeCompare(b[sortKey]);
        });

        return result;
    }, [harvesters, searchTerm, sortKey]);

    // 🔷 Stats
    const total = harvesters.length;
    const active = harvesters.filter(h => h.is_active).length;
    const totalCapacity = harvesters.reduce((sum, h) => sum + Number(h.capacity), 0);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-aswenna-navy" />
                <p className="mt-4 text-xs text-gray-400">Loading harvesters...</p>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">

            {/* 🔷 Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Total Machines</p>
                    <p className="text-2xl font-bold">{total}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Active</p>
                    <p className="text-2xl font-bold text-green-600">{active}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Total Capacity</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {totalCapacity.toLocaleString()}
                    </p>
                </div>

            </div>

            {/* 🔷 Header */}
            <div className="flex flex-col md:flex-row justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border">

                <div>
                    <h1 className="text-2xl font-bold">My Harvesters</h1>
                    <p className="text-xs text-gray-400">Manage your machines</p>
                </div>

                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search harvesters..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-xl"
                    />
                </div>
            </div>

            {/* 🔷 Error */}
            {error && (
                <div className="bg-red-50 border p-4 rounded-xl flex gap-2">
                    <AlertCircle /> {error}
                </div>
            )}

            {/* 🔷 Table */}
            <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-50 text-gray-400 text-xs uppercase">
                            <tr>
                                <th className="p-4 text-left">Machine</th>
                                <th className="p-4 text-left cursor-pointer" onClick={() => setSortKey('capacity')}>
                                    Capacity <ArrowUpDown size={12} />
                                </th>
                                <th className="p-4 text-left">Pricing</th>
                                <th className="p-4 text-left">Availability</th>
                                <th className="p-4 text-left">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {processedHarvesters.map((h) => {

                                const price = h.HarvesterPricings?.[0]?.price_per_unit;
                                const availabilityCount = h.HarvesterAvailabilities?.length || 0;

                                return (
                                    <tr key={h.harvester_id} className="hover:bg-gray-50">

                                        {/* Machine */}
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">

                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                                    <Tractor size={18} />
                                                </div>

                                                <div>
                                                    <p className="font-semibold">{h.model_name}</p>
                                                    <p className="text-xs text-gray-400 line-clamp-1">
                                                        {h.description}
                                                    </p>
                                                </div>

                                            </div>
                                        </td>

                                        {/* Capacity */}
                                        <td className="p-4 text-gray-600">
                                            {Number(h.capacity).toLocaleString()}
                                        </td>

                                        {/* Pricing */}
                                        <td className="p-4">
                                            {price ? (
                                                <span className="flex items-center gap-1 text-green-700 font-semibold">
                                                    <Coins size={14} /> {price} LKR
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 text-xs">Not set</span>
                                            )}
                                        </td>

                                        {/* Availability */}
                                        <td className="p-4">
                                            <span className="flex items-center gap-1 text-blue-600 font-semibold">
                                                <Calendar size={14} /> {availabilityCount} slots
                                            </span>
                                        </td>

                                        {/* Status */}
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(h.is_active)}`}>
                                                {h.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                    </tr>
                                );
                            })}
                        </tbody>

                    </table>

                </div>
            </div>

        </div>
    );
};

export default HarvesterList;