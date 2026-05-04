import { HarvesterPricing } from "@/types/harvester";
import { Clock, CreditCard, Info, LayoutGrid } from "lucide-react";

interface PricingProps {
    HarvesterPricings?: HarvesterPricing[];
}

const PricingCard: React.FC<PricingProps> = ({ HarvesterPricings }) => {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header — matches Availability */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
                <h2 className="flex items-center gap-2 text-[#EAF3DE] font-semibold text-sm">
                    <CreditCard size={15} className="text-[#EAF3DE]" />
                    Pricing
                </h2>
                <span className="text-[11px] font-medium text-[#EAF3DE] bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5">
                    {HarvesterPricings?.length ?? 0} rate
                    {HarvesterPricings?.length !== 1 ? "s" : ""}
                </span>
            </div>
            <div className="p-3 space-y-3">
                {HarvesterPricings?.length ? (
                    HarvesterPricings.map((price) => {
                        const isPerArea = price.rate_type === "PER_AREA";
                        const unitLabel = isPerArea ? "/ acre" : "/ hr";
                        const pillLabel = isPerArea ? "Acres" : "Hours";
                        const hint = isPerArea ? "Charged per harvested acre of paddy field" : "Charged per hour of active harvesting time";

                        return (
                            <div
                                key={price.pricing_id}
                                className="border border-[#C0DD97] rounded-xl overflow-hidden"
                            >
                                {/* Card header */}
                                <div className="flex items-center justify-between px-3 py-2 bg-[#EAF3DE]">
                                    <span className="text-[10px] font-semibold text-[#3B6D11] uppercase tracking-widest">
                                        {isPerArea ? "Per area" : "Per hour"}
                                    </span>
                                    <span className="flex items-center gap-1 text-[10px] font-semibold text-[#EAF3DE] bg-[#3B6D11] rounded-full px-2.5 py-0.5">
                                        {isPerArea
                                            ? <LayoutGrid size={9} />
                                            : <Clock size={9} />}
                                        {pillLabel}
                                    </span>
                                </div>

                                {/* Price display */}
                                <div className="flex items-end justify-between px-4 py-3">
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-xs font-semibold text-gray-400 mb-0.5">
                                            {price.currency}
                                        </span>
                                        <span className="text-2xl font-semibold text-gray-900 leading-none">
                                            {parseFloat(price.price_per_unit).toLocaleString()}
                                        </span>
                                        <span className="text-xs text-gray-400 self-end pb-0.5">
                                            {unitLabel}
                                        </span>
                                    </div>

                                    <div className="w-9 h-9 rounded-xl bg-[#EAF3DE] flex items-center justify-center">
                                        {isPerArea
                                            ? <LayoutGrid size={17} className="text-[#3B6D11]" />
                                            : <Clock size={17} className="text-[#3B6D11]" />}
                                    </div>
                                </div>

                                {/* Footer hint */}
                                <div className="flex items-center gap-1.5 px-3 py-2 border-t border-[#C0DD97] bg-[#EAF3DE]/30">
                                    <Info size={10} className="text-[#3B6D11] shrink-0" />
                                    <span className="text-[10px] text-[#3B6D11] font-medium">{hint}</span>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-6 text-gray-400 text-xs italic">No pricing models set yet.</div>
                )}
            </div>

        </div>

    )
}

export default PricingCard