// components/Harvester/Availability/AddAvailabilityForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Loader2, Info } from "lucide-react";
import api from "@/services/api";
import toast from "react-hot-toast";
import { BulkSlotResponse } from "@/types/availability";
import axios from "axios";
import { BulkSlotResultModal } from "./BulkSlotResultModal";

interface Props { harvesterId: string }

// Preview of a generated slot (shown before saving)
interface SlotPreview {
    start: string;
    end: string;
}

// Split a date range into slots of `splitHours` hours, skipping nightTime
function generateSlots(
    dateFrom: string,
    dateTo: string,
    timeStart: string,   // "HH:MM"
    timeEnd: string,     // "HH:MM"
    splitHours: number
): SlotPreview[] {
    const slots: SlotPreview[] = [];
    const cursor = new Date(`${dateFrom}T${timeStart}:00`);
    const rangeEnd = new Date(`${dateTo}T${timeEnd}:00`);

    while (cursor < rangeEnd) {
        const dayEnd = new Date(cursor);
        // Working hours end for this day
        dayEnd.setHours(
            parseInt(timeEnd.split(":")[0]),
            parseInt(timeEnd.split(":")[1]),
            0, 0
        );

        let slotEnd = new Date(cursor.getTime() + splitHours * 3_600_000);

        // Don't go past the day's working end
        if (slotEnd > dayEnd) slotEnd = new Date(dayEnd);

        if (slotEnd > cursor) {
            slots.push({
                start: cursor.toISOString(),
                end: slotEnd.toISOString(),
            });
        }

        // If we've hit the day's end, jump to next day's start
        if (slotEnd >= dayEnd) {
            cursor.setDate(cursor.getDate() + 1);
            cursor.setHours(
                parseInt(timeStart.split(":")[0]),
                parseInt(timeStart.split(":")[1]),
                0, 0
            );
        } else {
            cursor.setTime(slotEnd.getTime());
        }

        // Safety: never generate more than 200 slots at once
        if (slots.length >= 200) break;
    }

    return slots;
}

function fmtDT(iso: string) {
    const d = new Date(iso);
    return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
        }`;
}

export default function AddAvailabilityForm({ harvesterId }: Props) {
    const router = useRouter();

    const [bulkResult, setBulkResult] = useState<BulkSlotResponse | null>(null);

    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [timeStart, setTimeStart] = useState("07:00");
    const [timeEnd, setTimeEnd] = useState("18:00");
    const [splitHours, setSplitHours] = useState(2);

    const [previews, setPreviews] = useState<SlotPreview[]>([]);
    const [saving, setSaving] = useState(false);
    const [generated, setGenerated] = useState(false);

    // ── Generate preview ──────────────────────────────────────────────────────
    const handleGenerate = () => {
        if (!dateFrom || !dateTo || !timeStart || !timeEnd) {
            toast.error("Fill in all date and time fields first");
            return;
        }
        if (new Date(dateFrom) > new Date(dateTo)) {
            toast.error("'From' date must be before 'To' date");
            return;
        }
        const slots = generateSlots(dateFrom, dateTo, timeStart, timeEnd, splitHours);
        if (!slots.length) {
            toast.error("No slots generated — check your times");
            return;
        }
        setPreviews(slots);
        setGenerated(true);
    };

    // ── Remove a single preview slot before saving ────────────────────────────
    const removePreview = (index: number) =>
        setPreviews((prev) => prev.filter((_, i) => i !== index));

    // ── Save all previewed slots ──────────────────────────────────────────────
    const handleSave = async () => {
        if (!previews.length) return;
        setSaving(true);
        try {
            const res = await api.post<BulkSlotResponse>(
                `/availability/bulk/${harvesterId}`,
                {
                    slots: previews.map((s) => ({
                        start: s.start,
                        end: s.end,
                    })),
                }
            );

            const data = res.data;

            if (data.skipped_count > 0) {
                // Show the result modal so the user can see exactly which slots
                // were skipped and why — don't navigate away yet
                setBulkResult(data);
            } else {
                // All slots created cleanly — show toast and navigate
                toast.success(
                    `${data.created_count} slot${data.created_count !== 1 ? "s" : ""} saved`
                );
                router.push(`/en/dashboard/harvesters/${harvesterId}/availability`);
                router.refresh();
            }
        } catch (err: unknown) {
            // 409 = all slots overlapped, backend returned skipped array in error body
            if (axios.isAxiosError(err) && err.response?.data) {
                const data = err.response.data as BulkSlotResponse;
                if (data.skipped_count !== undefined) {
                    setBulkResult(data);
                    return;
                }
            }
            toast.error("Failed to save slots. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex-grow bg-[url('/paddy-bg-soft2.jpeg')] min-h-screen">
            <div className="max-w-2xl mx-auto space-y-5">
                {/* Top bar */}
                <div className=" px-4 py-3.5 flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="p-1 rounded-full hover:bg-white/10 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Add availability slots</h1>
                        <p className="text-[10px]  mt-0.5">Set a date range, working hours and split time</p>
                    </div>
                </div>

                <div className="max-w-lg mx-auto px-4 py-5 space-y-4">

                    {/* ── Configuration card ─────────────────────────────────────────── */}
                    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                        <div className="flex items-center gap-2 px-4 py-3 bg-[#3B6D11]">
                            <Info size={13} className="text-[#EAF3DE]" />
                            <p className="text-xs font-medium text-[#EAF3DE]">Slot configuration</p>

                        </div>
                        <div className="p-4 space-y-4">

                            {/* Date range */}
                            <div>
                                <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2">
                                    Date range
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">From</label>
                                        <input
                                            type="date"
                                            value={dateFrom}
                                            min={new Date().toISOString().split("T")[0]}
                                            onChange={(e) => { setDateFrom(e.target.value); setGenerated(false); }}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11] outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">To</label>
                                        <input
                                            type="date"
                                            value={dateTo}
                                            min={dateFrom || new Date().toISOString().split("T")[0]}
                                            onChange={(e) => { setDateTo(e.target.value); setGenerated(false); }}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11] outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Working hours */}
                            <div>
                                <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2">
                                    Working hours (daily)
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">Start time</label>
                                        <input
                                            type="time"
                                            value={timeStart}
                                            onChange={(e) => { setTimeStart(e.target.value); setGenerated(false); }}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11] outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">End time</label>
                                        <input
                                            type="time"
                                            value={timeEnd}
                                            onChange={(e) => { setTimeEnd(e.target.value); setGenerated(false); }}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11] outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Split interval */}
                            <div>
                                <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2">
                                    Slot duration (hours)
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {[1, 2, 3, 4, 6, 8].map((h) => (
                                        <button
                                            key={h}
                                            type="button"
                                            onClick={() => { setSplitHours(h); setGenerated(false); }}
                                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${splitHours === h
                                                ? "bg-[#3B6D11] text-[#EAF3DE] border-[#3B6D11]"
                                                : "border-gray-200 text-gray-500 hover:border-gray-300"
                                                }`}
                                        >
                                            {h}h
                                        </button>
                                    ))}
                                </div>
                                <p className="text-[10px] text-gray-400 mt-2">
                                    Each slot will be {splitHours} hour{splitHours !== 1 ? "s" : ""} long.
                                    Night hours are automatically excluded.
                                </p>
                            </div>

                            {/* Generate button */}
                            <button
                                onClick={handleGenerate}
                                className="w-full py-2.5 rounded-xl bg-[#EAF3DE] text-[#27500A] border border-[#C0DD97] text-sm font-medium hover:bg-[#C0DD97] transition-colors"
                            >
                                Preview generated slots
                            </button>

                        </div>
                    </div>

                    {/* ── Preview list ───────────────────────────────────────────────── */}
                    {generated && previews.length > 0 && (
                        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                            <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
                                <p className="text-xs font-medium text-[#EAF3DE]">
                                    Preview — {previews.length} slot{previews.length !== 1 ? "s" : ""}
                                </p>
                                <p className="text-[10px] text-[#EAF3DE]/60">
                                    Tap × to remove any you don&apos;t want
                                </p>
                            </div>

                            <div className="divide-y divide-gray-100 max-h-[360px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#C0DD97]">
                                {previews.map((slot, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center justify-between px-4 py-2.5"
                                    >
                                        <div>
                                            <p className="text-xs font-medium text-gray-900">
                                                {fmtDT(slot.start)} → {fmtDT(slot.end)}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => removePreview(i)}
                                            className="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 transition-colors"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Save button */}
                            <div className="p-4 border-t border-gray-100">
                                <button
                                    onClick={handleSave}
                                    disabled={saving || !previews.length}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium hover:bg-[#2f5a0e] disabled:opacity-50 transition-colors"
                                >
                                    {saving
                                        ? <><Loader2 size={14} className="animate-spin" /> Saving…</>
                                        : <><Plus size={14} /> Save {previews.length} slot{previews.length !== 1 ? "s" : ""}</>}
                                </button>
                                {/* Bulk result modal — shown when some or all slots were skipped */}
                                {bulkResult && (
                                    <BulkSlotResultModal
                                        result={bulkResult}
                                        onClose={() => setBulkResult(null)}
                                        onNavigate={() => {
                                            setBulkResult(null);
                                            router.push(`/en/dashboard/harvesters/${harvesterId}/availability`);
                                            router.refresh();
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}