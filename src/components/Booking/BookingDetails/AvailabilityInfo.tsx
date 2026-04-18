import { Calendar, ChevronRight } from "lucide-react"

interface Props {
    end: Date;
    start: Date;
}

const AvailabilityInfo: React.FC<Props> = ({ end, start }) => {
    return (
        <section className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm relative">
            <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                        <Calendar size={12} /> Date & Time
                    </h2>
                    <span className="text-xs font-bold text-aswenna-navy bg-gray-50 px-3 py-1 rounded-lg">
                        {start.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' })}
                    </span>
                </div>
            <div className="relative group">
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
        </section>

    );
}

export default AvailabilityInfo