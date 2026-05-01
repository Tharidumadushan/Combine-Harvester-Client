'use client';

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Activity, } from "lucide-react";
import { ReportMeta } from "@/types/misReports";
import { ReportCard } from "./shared/ReportCard";
import { ReportList, Revenue } from "./shared/ReportList";


const MisLandingPage: React.FC = () => {
    const bookingReports = ReportList.filter((r) => r.category === "Bookings");
    const revenueReports = ReportList.filter((r) => r.category === "Revenue");
    const usersFarmerReports = ReportList.filter((r) => r.category === "Users");
    const harvesterPricingReports = ReportList.filter((r) => r.category === "Harvesters");
    const OperationReports = ReportList.filter((r) => r.category === "Operations");

    return (
        <div className="min-h-screen bg-gray-50/60">

            {/* ── Page Header ── */}
            <div className="bg-white border-b border-gray-100">
                <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        {/* Left: Title block */}
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                                Reports &amp; Analytics
                            </h1>
                            <p className="text-gray-500 text-sm mt-1.5 ">
                                Select a report below to view platform data with date filters, charts, and export options.
                                All reports are restricted to admin access only.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Report Sections ── */}
            <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 space-y-12">

                {/* Bookings & Status */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-aswenna-green" />
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                                Bookings &amp; Status
                            </h2>
                        </div>
                        <div className="flex-1 h-px bg-gray-100" />
                        <span className="text-xs text-gray-400">{bookingReports.length} reports</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {bookingReports.map((report, i) => (
                            <ReportCard key={report.id} report={report} index={i} />
                        ))}
                    </div>
                </section>

                {/* CATEGORY 2 — Revenue & Financials  (Reports 4-5) */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-300" />
                            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                                Revenue &amp; Financials
                            </h2>
                        </div>
                        <div className="flex-1 h-px bg-gray-100" />

                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {revenueReports.map((report, i) => (
                            <ReportCard key={report.id} report={report} index={i} />
                        ))}
                    </div>
                </section>

                {/* CATEGORY 3 — Users & Farmers  (Reports 6-7) */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-300" />
                            <h2 className="text-xs font-bold uppercase tracking-widest">
                                Users &amp; Farmers
                            </h2>
                        </div>
                        <div className="flex-1 h-px bg-gray-100" />

                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {usersFarmerReports.map((report, i) => (
                            <ReportCard key={report.id} report={report} index={i} />
                        ))}
                    </div>
                </section>

                {/* CATEGORY 4 — Harvesters & Pricing  (Reports 8-9) */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-300" />
                            <h2 className="text-xs font-bold uppercase tracking-widest">
                                Users &amp; Farmers
                            </h2>
                        </div>
                        <div className="flex-1 h-px bg-gray-100" />

                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {harvesterPricingReports.map((report, i) => (
                            <ReportCard key={report.id} report={report} index={i} />
                        ))}
                    </div>
                </section>

                {/* CATEGORY 5 — Operations & Platform Health  (Reports 10-12) */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-300" />
                            <h2 className="text-xs font-bold uppercase tracking-widest">
                                Users &amp; Farmers
                            </h2>
                        </div>
                        <div className="flex-1 h-px bg-gray-100" />

                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {OperationReports.map((report, i) => (
                            <ReportCard key={report.id} report={report} index={i} />
                        ))}
                    </div>
                </section>
            </div>

            {/* ── Footer note ── */}
            <div className="max-w-6xl mx-auto px-4 md:px-8 pb-16">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar size={12} />
                    All reports query live data from the database. Results reflect the filters you apply on each report page.
                </div>
            </div>
        </div>
    );
};

export default MisLandingPage;