import RevenueSummaryReport from "@/components/MIS/reports/RevenueSummary/RevenueSummaryReport";

export const metadata = {
    title: "Revenue Summary | MIS Reports",
    description: "View total revenue from completed bookings by period and rate type, with min/max/avg cost breakdown.",
};

export default function RevenueSummaryPage() {
    return <RevenueSummaryReport />;
}