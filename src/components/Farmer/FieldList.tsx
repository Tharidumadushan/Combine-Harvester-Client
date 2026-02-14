'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import { Field } from '@/types/field';
import {
    Plus,
    Pencil,
    Trash2,
    Map as MapIcon,
    AlertCircle,
    Loader2,
    ArrowLeft
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import FieldListItem from './FieldListItem';

const FieldList: React.FC = () => {

    const [fields, setFields] = useState<Field[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    // Fetch the list of fields for the authenticated farmer 
    const fetchFields = async () => {
        try {
            setLoading(true);
            const response = await api.get<Field[]>('/fields');
            setFields(response.data);
        } catch (err: unknown) {
            setError('Failed to load your paddy fields. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFields();
    }, []);

    console.log(fields);

    //#region  Delete
    const handleDelete = async (fieldId: string) => {
        if (!confirm('Are you sure you want to delete this field? This action cannot be undone.')) return;

        try {
            await api.delete(`/fields/${fieldId}`);
            setFields(fields.filter(f => f.field_id !== fieldId));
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
            <div className="max-w-2xl  rounded-xl mx-auto p-4 bg-gray- min-h-screen">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full transition">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900">
                            My Paddy Fields
                        </h1>
                    </div>
                    <button
                        onClick={() => router.push('/en/dashboard/fields/new')}
                        className="flex items-center gap-2 bg-aswenna-green text-white px-4 py-2 rounded-xl font-bold hover:bg-aswenna-green/90 transition shadow-sm"
                    >
                        <Plus className="w-5 h-5" /> Add New Field
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
                        <AlertCircle className="w-5 h-5" />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {/* Fields List */}
                <div className="grid gap-4 mt-8">
                    {fields.length > 0 ? (
                        fields.map((field) => (<FieldListItem key={field.field_id} field={field} handleDelete={handleDelete}/>))
                    ) : (
                        <div className="text-center py-20 glass-widget">
                            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <MapIcon className="w-8 h-8 text-gray-300" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">No fields saved yet</h3>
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

export default FieldList;