'use client';

import React, { useEffect, useState, useMemo } from 'react';
import api from '@/services/api';
import { Field } from '@/types/field';
import {
    Plus,
    Pencil,
    Trash2,
    Search,
    AlertCircle,
    Loader2,
    ArrowUpDown,
    MapIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

type SortKey = 'field_name' | 'calculated_area_acres' | 'created_at';
type SortOrder = 'asc' | 'desc';

const AdminFieldList: React.FC = () => {
    const router = useRouter();

    const [fields, setFields] = useState<Field[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('created_at');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

    const fetchFields = async () => {
        try {
            setLoading(true);
            const response = await api.get<Field[]>('/fields');
            setFields(response.data);
        } catch (err) {
            setError('Failed to load fields database.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFields();
    }, []);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortOrder('asc');
        }
    };

    const processedFields = useMemo(() => {
        let result = [...fields];

        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            result = result.filter(f =>
                f.field_name.toLowerCase().includes(search) ||
                f.field_id.toLowerCase().includes(search) ||
                f.farmer_id.toLowerCase().includes(search)
            );
        }

        result.sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];

            if (sortKey === 'calculated_area_acres') {
                valA = Number(valA);
                valB = Number(valB);
            }

            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [fields, searchTerm, sortKey, sortOrder]);

    const handleDelete = async (fieldId: string) => {
        if (!confirm('Are you sure you want to delete this field record?')) return;

        try {
            await api.delete(`/fields/${fieldId}`);
            setFields(fields.filter(f => f.field_id !== fieldId));
            toast.success("Field deleted");
        } catch {
            toast.error('Error deleting field');
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-aswenna-navy" />
                <p className="mt-4 text-xs text-gray-400">Loading database...</p>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">

            {/* 🔷 Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Total Fields</p>
                    <p className="text-2xl font-bold">{fields.length}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Avg Area</p>
                    <p className="text-2xl font-bold">
                        {(fields.reduce((a, f) => a + Number(f.calculated_area_acres), 0) / (fields.length || 1)).toFixed(2)}
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Latest Entry</p>
                    <p className="text-sm font-semibold">
                        {fields[0] ? new Date(fields[0].created_at).toLocaleDateString() : "-"}
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Results</p>
                    <p className="text-2xl font-bold text-green-600">{processedFields.length}</p>
                </div>
            </div>

            {/* 🔷 Header */}
            <div className="flex flex-col md:flex-row justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border">

                <div>
                    <h1 className="text-2xl font-bold">Field Directory</h1>
                    <p className="text-xs text-gray-400">Manage all field records</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">

                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-xl"
                        />
                    </div>

                    <button
                        onClick={() => router.push('/admin/fields/new')}
                        className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-xl"
                    >
                        <Plus size={16} /> Add
                    </button>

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
                                <th className="p-4 cursor-pointer" onClick={() => handleSort('field_name')}>
                                    Name <ArrowUpDown size={12} />
                                </th>
                                <th className="p-4">Owner</th>
                                <th className="p-4 cursor-pointer" onClick={() => handleSort('calculated_area_acres')}>
                                    Area
                                </th>
                                <th className="p-4 cursor-pointer" onClick={() => handleSort('created_at')}>
                                    Date
                                </th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {processedFields.map(field => (
                                <tr key={field.field_id} className="hover:bg-gray-50">

                                    <td className="p-4">
                                        <div className="flex gap-3">
                                            <MapIcon className="text-green-600" />
                                            <div>
                                                <p className="font-semibold">{field.field_name}</p>
                                                <p className="text-xs text-gray-400">
                                                    {field.field_id.slice(0, 8)}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="p-4 text-xs font-mono">
                                        {field.farmer_id.slice(0, 8)}
                                    </td>

                                    <td className="p-4">
                                        <div>
                                            <p>{Number(field.calculated_area_acres).toFixed(2)} Acres</p>
                                            <p className="text-xs text-gray-400">
                                                {(Number(field.calculated_area_acres) * 4046.86).toFixed(0)} m²
                                            </p>
                                        </div>
                                    </td>

                                    <td className="p-4">
                                        {new Date(field.created_at).toLocaleDateString()}
                                    </td>

                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => router.push(`/admin/fields/edit/${field.field_id}`)}
                                                className="p-2 bg-blue-100 rounded"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(field.field_id)}
                                                className="p-2 bg-red-100 rounded"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            </div>

        </div>
    );
};

export default AdminFieldList;