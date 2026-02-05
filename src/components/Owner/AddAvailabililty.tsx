'use client';

import api from "@/services/api";
import { AutoSplitParams, AvailabilityPoint, Harvester, HarvesterAvailability } from "@/types/harvester";
import { Clock, Info, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import AvailabilityForm from "./AvailabilityForm";

interface AddAvailabilitySlotsProps {
    HarvesterData: Harvester;
    onDataChange: () => Promise<void>;
}


const AddAvailabilitySlots: React.FC<AddAvailabilitySlotsProps> = ({ HarvesterData, onDataChange }) => {

    const [showAvailabilityForm, setShowAvailabilityForm] = useState<boolean>(false);
    // Use the Intersection here
    const [availabilityData, setAvailabilityData] = useState<Partial<HarvesterAvailability & AutoSplitParams>>({
        is_auto_split: true,
        harvester_id: '',
        availability_range: [
            { value: '', inclusive: true },
            { value: '', inclusive: false }
        ],
        // Optional: Set default values for the split config
        split_hours: 6,
        day_active_start: "06:00",
        day_active_end: "18:00"
    });

    // 3. ADD AVAILABILITY
    const handleSaveAvailability = async (e: React.FormEvent) => {
        e.preventDefault();
        const start = availabilityData.availability_range?.[0]?.value;
        const end = availabilityData.availability_range?.[1]?.value;


        if (!start || !end) {
            toast.error("Please select both a Start and End date.");
            return;
        }

        // 2. Logic Validation: Ensure End is after Start
        if (new Date(start) >= new Date(end)) {
            toast.error("The End time must be after the Start time.");
            return;
        }

        // 3. Auto-Split Specific Validations
        if (availabilityData.is_auto_split) {
            if (!availabilityData.split_hours || availabilityData.split_hours <= 0) {
                toast.error("Please enter a valid number of hours to split by.");
                return;
            }
            if (!availabilityData.day_active_start || !availabilityData.day_active_end) {
                toast.error("Please set the active daily time range (e.g., 6am - 3pm).");
                return;
            }
        }

        try {
            const payload = availabilityData;
            await api.post(`/harvesters/${HarvesterData.harvester_id}/availability`, payload);

            toast.success('Availability slot added!');
            toggleAvailabilityForm();
            await onDataChange();
        } catch (error: unknown) {
            toast.error('Error saving availability');
        }
    };

    // 4. DELETE AVAILABILITY
    const handleDeleteAvailability = async (availabilityId: string) => {
        if (!confirm('Are you sure you want to delete this slot?')) return;

        try {
            await api.delete(`/harvesters/${HarvesterData.harvester_id}/availability/${availabilityId}`);
            toast.success('Availability deleted');
            await onDataChange();
        } catch (error: unknown) {
            toast.error('Failed to delete availability');
        }
    };

    // Show Hide Form
    const toggleAvailabilityForm = () => {
        if (showAvailabilityForm) {
            setShowAvailabilityForm(false);
            setAvailabilityData({
                availability_id: undefined,
                harvester_id: undefined,
                availability_range: [
                    { value: '', inclusive: true },
                    { value: '', inclusive: false }
                ]
            });
            return;
        }
        setShowAvailabilityForm(!showAvailabilityForm)
    };

    const handleEditAvailability = (slot: HarvesterAvailability) => {
        console.log(slot)
        setAvailabilityData(slot);
        setShowAvailabilityForm(true);
    };

    return (
        <section className="glass-widget p-4 rounded-lg border border-aswenna-green/20 shadow-sm">
            <div className="flex items-center justify-between border-b border-aswenna-green pb-2 mb-4">
                <div className="flex items-center gap-2 text-aswenna-green">
                    <Clock size={18} />
                    <h2 className="font-bold uppercase tracking-wider text-xs">Availability</h2>
                </div>
                <button
                    type="button"
                    onClick={() => { toggleAvailabilityForm() }}
                    className="flex items-center gap-1 text-[10px] bg-aswenna-green text-white px-2 py-1 rounded hover:bg-aswenna-navy transition-colors"
                >
                    {showAvailabilityForm ? <X size={12} /> : <Plus size={12} />}
                    {showAvailabilityForm ? "Cancel" : "Add New"}
                </button>
            </div>

            {/* Collapsible Form */}
            {showAvailabilityForm && (<AvailabilityForm Data={availabilityData} setData={setAvailabilityData} handleSaveChange={handleSaveAvailability} />)}

            <div className="space-y-2">
                {HarvesterData.HarvesterAvailabilities?.length ? (
                    HarvesterData.HarvesterAvailabilities.map((slot) => (
                        <div key={slot.availability_id} className="flex items-center justify-between bg-white p-3 rounded-md shadow-sm border-l-4 border-aswenna-green">
                            <span className="text-xs text-gray-700 font-medium">
                                {new Date(slot.availability_range[0].value).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                {" to "}
                                {new Date(slot.availability_range[1].value).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            </span>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => handleEditAvailability(slot)} className="text-aswenna-navy hover:text-aswenna-green"><Pencil size={14} /></button>
                                <button type="button" onClick={() => handleDeleteAvailability(slot.availability_id)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="flex items-center gap-2 text-gray-400 italic text-xs py-4">
                        <Info size={14} /> No availability records found.
                    </div>
                )}
            </div>
        </section>
    )
}

export default AddAvailabilitySlots;