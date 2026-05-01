import { ReportMeta } from "@/types/misReports";
import {ArrowRight,Filter,Download,ChevronRight,BookOpen} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";


// support components
const CategoryPill: React.FC<{ label: string }> = ({ label }) => (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-aswenna-navy/5 text-aswenna-navy px-2.5 py-1 rounded-full">
        <BookOpen size={9} />
        {label}
    </span>
);

const FeatureTag: React.FC<{ label: string; color: string }> = ({ label, color }) => (
    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${color}`}>
        {label}
    </span>
);

export const ReportCard: React.FC<{ report: ReportMeta; index: number }> = ({ report, index }) => {
    const router = useRouter();
    const [hovered, setHovered] = useState(false);

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={`
                relative group bg-white rounded-2xl border shadow-sm
                transition-all duration-300 cursor-pointer overflow-hidden
                ${hovered ? "shadow-lg -translate-y-0.5 border-gray-300" : "border-gray-100"}
            `}
            onClick={() => router.push(report.href)}
            style={{ animationDelay: `${index * 80}ms` }}
        >
            {/* Top accent bar */}
            <div className={`h-1 w-full ${report.bgColor} transition-all duration-300 ${hovered ? "opacity-100" : "opacity-60"}`} />

            <div className="p-6">
                {/* Header row */}
                <div className="flex items-start justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl ${report.bgColor} flex items-center justify-center ${report.accentColor} transition-transform duration-300 ${hovered ? "scale-110" : ""}`}>
                        {report.icon}
                    </div>
                    <CategoryPill label={report.category} />
                </div>

                {/* Title & description */}
                <h3 className="text-base font-bold text-gray-900 mb-2 leading-snug">
                    {report.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-5">
                    {report.description}
                </p>

                {/* Filters available */}
                <div className="mb-4">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2 flex items-center gap-1">
                        <Filter size={9} /> Filters
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {report.filters.map((f) => (
                            <FeatureTag
                                key={f}
                                label={f}
                                color={`${report.borderColor} ${report.textColor} bg-transparent`}
                            />
                        ))}
                    </div>
                </div>

                {/* Outputs */}
                <div className="mb-5">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2 flex items-center gap-1">
                        <Download size={9} /> Outputs
                    </p>
                    <ul className="space-y-1">
                        {report.outputs.map((o) => (
                            <li key={o} className="flex items-center gap-2 text-xs text-gray-600">
                                <ChevronRight size={11} className={report.accentColor} />
                                {o}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* CTA */}
                <button
                    className={`
                        w-full flex items-center justify-center gap-2
                        text-sm font-bold py-2.5 rounded-xl border transition-all duration-200
                        ${hovered
                            ? `${report.bgColor} ${report.accentColor} ${report.borderColor}`
                            : "bg-gray-50 text-gray-500 border-gray-100 hover:border-gray-200"
                        }
                    `}
                >
                    Open Report
                    <ArrowRight size={15} className={`transition-transform duration-200 ${hovered ? "translate-x-0.5" : ""}`} />
                </button>
            </div>
        </div>
    );
};
