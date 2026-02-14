import { HarvesterAvailability } from "@/types/harvester";
import { ChevronRight, Clock, Info } from "lucide-react";

interface AvailabilityProps {
    Availabilities?: HarvesterAvailability[];
}

const Availability: React.FC<AvailabilityProps> = ({ Availabilities }) => {
    return (
        <>
            <div className="bg-white rounded-2xl border shadow-sm p-4">
                {/* Header - Fixed */}
                <div className="flex items-center justify-between mb-6 border-b pb-2">
                    <h2 className="flex items-center gap-2 text-aswenna-navy font-bold text-sm uppercase">
                        <Clock size={18} className="text-aswenna-gold" /> Availability
                    </h2>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Schedule</span>
                </div>

                {/* --- SCROLLABLE CONTAINER START --- */}
                <div 
                    className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar"
                >
                    {Availabilities?.length ? (
                        Availabilities.map((avail) => {
                            const start = new Date(avail.availability_range[0].value);
                            const end = new Date(avail.availability_range[1].value);

                            return (
                                <div key={avail.availability_id} className="relative group">
                                    <div className="flex items-center justify-between p-4 bg-aswenna-gold/5 border border-aswenna-gold/10 rounded-2xl transition-all hover:bg-aswenna-gold/10">

                                        {/* Start Date Pillar */}
                                        <div className="flex flex-col items-center">
                                            <span className="text-[12px] font-black uppercase tracking-tighter">Start</span>
                                            <span className="text-sm font-bold text-aswenna-navy">
                                                {start.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                            </span>
                                            <span className="text-[10px] text-gray-400">{start.getFullYear()}</span>
                                        </div>

                                        {/* Connecting Arrow & Duration */}
                                        <div className="flex-1 flex flex-col items-center px-4">
                                            <div className="relative w-full flex items-center justify-center">
                                                <div className="h-[2px] w-full bg-aswenna-gold/20 rounded-full" />
                                                <div className="absolute bg-white border border-aswenna-gold/30 p-1 rounded-full shadow-sm">
                                                    <ChevronRight size={14} />
                                                </div>
                                            </div>
                                            <span className="mt-5 text-[9px] font-bold uppercase">
                                                {Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))} Days Available
                                            </span>
                                        </div>

                                        {/* End Date Pillar */}
                                        <div className="flex flex-col items-center">
                                            <span className="text-[12px] font-black text-red uppercase tracking-tighter">End</span>
                                            <span className="text-sm font-bold text-aswenna-navy">
                                                {end.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                            </span>
                                            <span className="text-[10px] text-gray-400">{end.getFullYear()}</span>
                                        </div>

                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center py-10">
                            <div className="inline-flex p-3 rounded-full bg-gray-50 text-gray-300 mb-2">
                                <Info size={24} />
                            </div>
                            <p className="text-xs text-gray-400 italic">No availability slots listed for this machine.</p>
                        </div>
                    )}
                </div>
                {/* --- SCROLLABLE CONTAINER END --- */}

                {/* Optional: Simple CSS for a cleaner scrollbar */}
                <style jsx>{`
                    .custom-scrollbar::-webkit-scrollbar {
                        width: 4px;
                    }
                    .custom-scrollbar::-webkit-scrollbar-track {
                        background: transparent;
                    }
                    .custom-scrollbar::-webkit-scrollbar-thumb {
                        background: #D4AF3733; /* Aswenna Gold with low opacity */
                        border-radius: 10px;
                    }
                    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                        background: #D4AF37;
                    }
                `}</style>
            </div>
        </>
    )
}

export default Availability;