// components/Harvester/Availability/AvailabilityList.tsx
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Loader2, Calendar, Search, X } from "lucide-react";
import { useAvailability } from "./hooks/useAvailability";
import { AvailabilitySlotCard } from "./AvailabilitySlotCard";
import { ConfirmDialog } from "./ConfirmDialog";
import { HarvesterAvailability } from "@/types/harvester";

interface Props { harvesterId: string }

// What the confirm dialog is currently targeting
interface PendingAction {
    slot: HarvesterAvailability;
    type: "delete" | "disable" | "enable";
}

export default function AvailabilityList({ harvesterId }: Props) {
    const router = useRouter();
    const { slots, loading, deleteSlot, toggleSlot } = useAvailability(harvesterId);

    // ── Filter state ────────────────────────────────────────────────────────────
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    // ── Dialog state ────────────────────────────────────────────────────────────
    const [pending, setPending] = useState<PendingAction | null>(null);

    // ── Filtered slots ──────────────────────────────────────────────────────────
    const filtered = useMemo(() => {
        return slots.filter((slot) => {
            const start = new Date(slot.availability_range[0].value);
            if (dateFrom && start < new Date(dateFrom)) return false;
            if (dateTo && start > new Date(dateTo + "T23:59:59")) return false;
            return true;
        });
    }, [slots, dateFrom, dateTo]);

    // ── Dialog helpers ──────────────────────────────────────────────────────────
    const openDelete = (slot: HarvesterAvailability) => setPending({ slot, type: "delete" });
    const openToggle = (slot: HarvesterAvailability, active: boolean) =>
        setPending({ slot, type: active ? "enable" : "disable" });

    const handleConfirm = async () => {
        if (!pending) return;
        if (pending.type === "delete") {
            await deleteSlot(pending.slot.availability_id);
        } else {
            await toggleSlot(
                pending.slot.availability_id,
                pending.type === "enable"
            );
        }
        setPending(null);
    };

    // Dialog copy per action type
    const DIALOG_COPY = {
        delete: {
            title: "Delete this slot?",
            message: "This slot will be permanently removed. Farmers will no longer see it.",
            label: "Delete slot",
        },
        disable: {
            title: "Disable this slot?",
            message: "This slot will be hidden from farmers but can be re-enabled any time.",
            label: "Disable slot",
        },
        enable: {
            title: "Enable this slot?",
            message: "This slot will become visible to farmers and available for booking.",
            label: "Enable slot",
        },
    };

    // ── Loading skeleton ────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-[#3B6D11]" />
                <p className="mt-3 text-sm text-gray-400">Loading slots…</p>
            </div>
        );
    }

    const copy = pending ? DIALOG_COPY[pending.type] : null;

    return (
        <>
            <div className="flex-grow bg-[url('/paddy-bg-soft2.jpeg')] ">
                <div className="max-w-2xl mx-auto space-y-5">
                    {/* ── Top bar ─────────────────────────────────────────────────────── */}
                    <div className=" px-4 py-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.back()}
                                className="p-1 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">Availability slots</h1>
                                <p className="text-[10px] mt-0.5">
                                    {slots.length} total · {slots.filter((s) => s.active !== false).length} active
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() =>
                                router.push(`/en/dashboard/harvesters/availability/${harvesterId}/new`)
                            }
                            className="flex items-center gap-2 bg-[#3B6D11] text-[#EAF3DE] px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2f5a0e] transition shadow-sm"
                        >
                            <Plus size={12} /> Add slot
                        </button>
                    </div>

                    <div className="max-w-lg mx-auto px-4 py-5 space-y-4">
                        {/* ── Date filter bar — always visible ──────────────────────────── */}
                        <div className="bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl shadow-sm p-4 space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                                        From
                                    </label>
                                    <input
                                        type="date"
                                        value={dateFrom}
                                        onChange={(e) => setDateFrom(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11] outline-none transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                                        To
                                    </label>
                                    <input
                                        type="date"
                                        value={dateTo}
                                        onChange={(e) => setDateTo(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:ring-2 focus:ring-[#3B6D11]/15 focus:border-[#3B6D11] outline-none transition"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between px-0.5">
                                <span className="text-[11px] text-gray-400">
                                    {filtered.length} of {slots.length} slot{slots.length !== 1 ? "s" : ""} shown
                                </span>
                                {(dateFrom || dateTo) && (
                                    <button
                                        onClick={() => { setDateFrom(""); setDateTo(""); }}
                                        className="flex items-center gap-1 text-[11px] text-[#3B6D11] font-medium"
                                    >
                                        <X size={11} /> Clear
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* ── Slot list ─────────────────────────────────────────────────── */}
                        {filtered.length > 0 ? (
                            <div className="space-y-3">
                                {filtered.map((slot) => (
                                    <AvailabilitySlotCard
                                        key={slot.availability_id}
                                        slot={slot}
                                        onDelete={() => openDelete(slot)}
                                        onToggle={(active) => openToggle(slot, active)}
                                    />
                                ))}
                            </div>
                        ) : slots.length === 0 ? (
                            // No slots at all
                            <div className="text-center py-16 bg-white/80 rounded-2xl border border-gray-100">
                                <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
                                    <Calendar size={22} className="text-gray-300" />
                                </div>
                                <p className="text-sm font-medium text-gray-700">No slots yet</p>
                                <p className="text-xs text-gray-400 mt-1 mb-4">
                                    Add your first availability window so farmers can book.
                                </p>
                                <button
                                    onClick={() =>
                                        router.push(`/en/dashboard/harvesters/availability/${harvesterId}/new`)
                                    }
                                    className="inline-flex items-center gap-2 bg-[#3B6D11] text-[#EAF3DE] px-4 py-2 rounded-xl text-sm font-medium"
                                >
                                    <Plus size={14} /> Add first slot
                                </button>
                            </div>
                        ) : (
                            // Slots exist but filter hides them all
                            <div className="text-center py-14 bg-white/80 rounded-2xl border border-gray-100">
                                <Search size={22} className="text-gray-300 mx-auto mb-3" />
                                <p className="text-sm font-medium text-gray-700">No slots in this range</p>
                                <button
                                    onClick={() => { setDateFrom(""); setDateTo(""); }}
                                    className="mt-2 text-xs text-[#3B6D11] font-medium underline"
                                >
                                    Clear filter
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            </div>

            {/* ── Confirm dialog ─────────────────────────────────────────────────── */}
            {copy && (
                <ConfirmDialog
                    open={!!pending}
                    title={copy.title}
                    message={copy.message}
                    confirmLabel={copy.label}
                    confirmStyle={pending!.type === "enable" ? "enable" : pending!.type}
                    onConfirm={handleConfirm}
                    onCancel={() => setPending(null)}
                />
            )}
        </>
    );
}