
import { ReportMeta } from "@/types/misReports";
import {BarChart3,ClipboardList,TrendingUp,Receipt,Tractor,Users,UserCheck,Activity,Tag,Bell,Sprout,ShieldCheck,} from "lucide-react";


export const ReportList: ReportMeta[] = [
    // ── CATEGORY 1: Bookings ─────────────────────────────────────────────────
    {
        id: "booking-volume",
        href: "/en/admin/mis/booking-volume", //[locale]\admin\mis\audit-log\page.tsx
        icon: <BarChart3 size={22} />,
        accentColor: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        textColor: "text-blue-700",
        category: "Bookings",
        title: "Booking Volume Over Time",
        description:
            "Track how many bookings are placed across any date range, broken down by your chosen time granularity. Identify peak seasons, slow periods, and growth trends at a glance.",
        filters: ["Date range", "Period (day / week / month / quarter / year)", "Status", "Harvester", "Farmer"],
        outputs: ["Period-by-period booking counts", "Revenue per period", "Summary KPI cards"],
    },
    {
        id: "booking-funnel",
        href: "/en/admin/mis/booking-funnel",
        icon: <TrendingUp size={22} />,
        accentColor: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-700",
        category: "Bookings",
        title: "Booking Status Funnel",
        description:
            "Understand how bookings move through the lifecycle from REQUESTED to COMPLETED. See where drop-offs happen and calculate confirmation, completion, and cancellation rates.",
        filters: ["Date range", "Harvester", "Farmer"],
        outputs: ["Status distribution (count & %)", "Request-to-confirm rate", "Confirm-to-complete rate", "Cancellation rate"],
    },
    {
        id: "audit-log",
        href: "/en/admin/mis/audit-log",
        icon: <ClipboardList size={22} />,
        accentColor: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
        textColor: "text-purple-700",
        category: "Bookings",
        title: "Status Change Audit Log",
        description:
            "A full paginated record of every status change made to any booking — including who made the change, when, and what it was changed to. Essential for accountability and dispute resolution.",
        filters: ["Date range", "Status", "Changed by user", "Booking ID", "Page / limit"],
        outputs: ["Chronological change log", "Per-status change counts", "User attribution", "Pagination metadata"],
    },

    // ── CATEGORY 2: Revenue ──────────────────────────────────────────────────
    {
        id: "revenue-summary",
        href: "/en/admin/mis/revenue-summary",
        icon: <Receipt size={22} />,
        accentColor: "text-emerald-600",
        bgColor: "bg-emerald-50",
        borderColor: "border-emerald-200",
        textColor: "text-emerald-700",
        category: "Revenue",
        title: "Revenue Summary",
        description:
            "Aggregate revenue from completed bookings by time period and rate type (PER_AREA vs PER_HOUR). Compare pricing model performance and identify your highest-earning periods.",
        filters: ["Date range", "Period (day / week / month / quarter / year)", "Rate type", "Harvester"],
        outputs: ["Total & average revenue per period", "Revenue split by rate type", "Min / max cost", "Summary KPIs"],
    },
    {
        id: "revenue-by-harvester",
        href: "/en/admin/mis/revenue-by-harvester",
        icon: <Tractor size={22} />,
        accentColor: "text-teal-600",
        bgColor: "bg-teal-50",
        borderColor: "border-teal-200",
        textColor: "text-teal-700",
        category: "Revenue",
        title: "Revenue by Harvester",
        description:
            "Rank harvesters by total revenue earned from completed bookings. Identify top-performing machines, reward high-earning owners, and detect underperforming or idle machines.",
        filters: ["Date range", "Top N (max 100)", "Rate type"],
        outputs: ["Harvester ranking by revenue", "Completed booking count", "Avg revenue per booking", "Platform totals for benchmarking"],
    },

    // ── CATEGORY 3: Users ────────────────────────────────────────────────────
    {
        id: "user-registrations",
        href: "/en/admin/mis/user-registrations",
        icon: <Users size={22} />,
        accentColor: "text-amber-600",
        bgColor: "bg-amber-50",
        borderColor: "border-amber-200",
        textColor: "text-amber-700",
        category: "Users",
        title: "New User Registrations",
        description:
            "Track new account creation over time, broken down by role (FARMER, HARVESTER_OWNER, ADMIN). Understand whether platform growth is driven by supply, demand, or both.",
        filters: ["Date range", "Period (day / week / month / quarter / year)", "Role", "Active status"],
        outputs: ["Registrations per period by role", "Active vs inactive split", "Summary totals by role"],
    },
    {
        id: "top-farmers",
        href: "/en/admin/mis/top-farmers",
        icon: <UserCheck size={22} />,
        accentColor: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
        textColor: "text-orange-700",
        category: "Users",
        title: "Top Farmers by Activity",
        description:
            "Rank farmers by total bookings placed. Includes completed and cancelled counts, total spend, geographic details, and platform-wide benchmarks for comparison.",
        filters: ["Date range", "Top N (max 100)", "Booking status"],
        outputs: ["Farmer ranking by booking count", "Completed & cancelled counts", "Total & avg spend", "City / province breakdown"],
    },

    // ── CATEGORY 4: Harvesters ───────────────────────────────────────────────
    {
        id: "harvester-utilisation",
        href: "/en/admin/mis/harvester-utilisation",
        icon: <Activity size={22} />,
        accentColor: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        textColor: "text-red-700",
        category: "Harvesters",
        title: "Harvester Utilisation",
        description:
            "Compare each harvester's total available hours against actual booked hours to calculate a utilisation percentage. Machines below 20% utilisation are flagged as idle.",
        filters: ["Date range", "Harvester", "Owner"],
        outputs: ["Available vs booked hours per harvester", "Utilisation percentage", "Idle machine count", "Fleet-wide average"],
    },
    {
        id: "harvester-pricing",
        href: "/en/admin/mis/harvester-pricing",
        icon: <Tag size={22} />,
        accentColor: "text-pink-600",
        bgColor: "bg-pink-50",
        borderColor: "border-pink-200",
        textColor: "text-pink-700",
        category: "Harvesters",
        title: "Harvester Pricing Overview",
        description:
            "A complete listing of all harvesters with their current pricing configurations. No date range needed — reflects the live state of pricing rules. Includes all-time booking and revenue stats per machine.",
        filters: ["Rate type", "Currency", "Active only"],
        outputs: ["Rate type & price per unit", "Min / max / avg prices", "Completed bookings & revenue per harvester", "Active vs inactive count"],
    },

    // ── CATEGORY 5: Operations ───────────────────────────────────────────────
    {
        id: "notification-delivery",
        href: "/en/admin/mis/notification-delivery",
        icon: <Bell size={22} />,
        accentColor: "text-cyan-600",
        bgColor: "bg-cyan-50",
        borderColor: "border-cyan-200",
        textColor: "text-cyan-700",
        category: "Operations",
        title: "Notification Delivery Report",
        description:
            "Monitor SMS, EMAIL, and PUSH notification delivery success and failure rates. Identify unreliable channels before they affect farmer-harvester communication.",
        filters: ["Date range", "Channel (SMS / EMAIL / PUSH)", "Status (PENDING / SENT / FAILED)"],
        outputs: ["Delivery rate per channel", "Sent / failed / pending counts", "Overall platform delivery rate", "Channel × status matrix"],
    },
    {
        id: "field-growth",
        href: "/en/admin/mis/field-growth",
        icon: <Sprout size={22} />,
        accentColor: "text-lime-600",
        bgColor: "bg-lime-50",
        borderColor: "border-lime-200",
        textColor: "text-lime-700",
        category: "Operations",
        title: "Field Registration Growth",
        description:
            "Track the number of agricultural fields and total acreage registered over time, broken down by city. Total registered acreage is a leading indicator of future booking demand.",
        filters: ["Date range", "Period (day / week / month / quarter / year)", "Farmer", "City"],
        outputs: ["New fields & total acres per period", "Avg field size", "Top 10 cities by acreage", "Unique farmers onboarded"],
    },
    {
        id: "active-sessions",
        href: "/en/admin/mis/active-sessions",
        icon: <ShieldCheck size={22} />,
        accentColor: "text-slate-600",
        bgColor: "bg-slate-50",
        borderColor: "border-slate-200",
        textColor: "text-slate-700",
        category: "Operations",
        title: "Active Session Audit",
        description:
            "A real-time snapshot of all active user sessions (live refresh tokens), grouped by role. Flags sessions expiring soon and shows the 20 most recently issued tokens for anomaly detection.",
        filters: ["Role", "Expiring within (hours, default 24, max 168)"],
        outputs: ["Active sessions by role", "Expiring soon count", "Unique users online", "20 most recent tokens"],
    },
];


export const Revenue: ReportMeta[] = [
    {
        id: "booking-volume",
        href: "/en/admin/mis/booking-volume",
        icon: <BarChart3 size={22} />,
        accentColor: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        textColor: "text-blue-700",
        category: "Bookings",
        title: "Booking Volume Over Time",
        description:
            "Track how many bookings are placed across any date range, broken down by your chosen time granularity. Identify peak seasons, slow periods, and growth trends at a glance.",
        filters: ["Date range", "Period (day / week / month)", "Status", "Harvester", "Farmer"],
        outputs: ["Period-by-period booking counts", "Revenue per period", "Summary KPI cards"],
    },
    {
        id: "booking-funnel",
        href: "/en/admin/mis/booking-funnel",
        icon: <TrendingUp size={22} />,
        accentColor: "text-aswenna-green",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-700",
        category: "Bookings",
        title: "Booking Status Funnel",
        description:
            "Understand how bookings move through the lifecycle from REQUESTED to COMPLETED. See exactly where drop-offs happen and calculate confirmation, completion, and cancellation rates.",
        filters: ["Date range", "Harvester", "Farmer"],
        outputs: ["Status distribution", "Conversion rates", "Cancellation rate"],
    }
];

export const UserReport: ReportMeta[] = [
    {
        id: "booking-volume",
        href: "/en/admin/mis/booking-volume",
        icon: <BarChart3 size={22} />,
        accentColor: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        textColor: "text-blue-700",
        category: "Bookings",
        title: "Booking Volume Over Time",
        description:
            "Track how many bookings are placed across any date range, broken down by your chosen time granularity. Identify peak seasons, slow periods, and growth trends at a glance.",
        filters: ["Date range", "Period (day / week / month)", "Status", "Harvester", "Farmer"],
        outputs: ["Period-by-period booking counts", "Revenue per period", "Summary KPI cards"],
    },
    {
        id: "booking-funnel",
        href: "/en/admin/mis/booking-funnel",
        icon: <TrendingUp size={22} />,
        accentColor: "text-aswenna-green",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-700",
        category: "Bookings",
        title: "Booking Status Funnel",
        description:
            "Understand how bookings move through the lifecycle from REQUESTED to COMPLETED. See exactly where drop-offs happen and calculate confirmation, completion, and cancellation rates.",
        filters: ["Date range", "Harvester", "Farmer"],
        outputs: ["Status distribution", "Conversion rates", "Cancellation rate"],
    }
];

export const HarvesterReports: ReportMeta[] = [
    {
        id: "booking-volume",
        href: "/en/admin/mis/booking-volume",
        icon: <BarChart3 size={22} />,
        accentColor: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        textColor: "text-blue-700",
        category: "Bookings",
        title: "Booking Volume Over Time",
        description:
            "Track how many bookings are placed across any date range, broken down by your chosen time granularity. Identify peak seasons, slow periods, and growth trends at a glance.",
        filters: ["Date range", "Period (day / week / month)", "Status", "Harvester", "Farmer"],
        outputs: ["Period-by-period booking counts", "Revenue per period", "Summary KPI cards"],
    },
    {
        id: "booking-funnel",
        href: "/en/admin/mis/booking-funnel",
        icon: <TrendingUp size={22} />,
        accentColor: "text-aswenna-green",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-700",
        category: "Bookings",
        title: "Booking Status Funnel",
        description:
            "Understand how bookings move through the lifecycle from REQUESTED to COMPLETED. See exactly where drop-offs happen and calculate confirmation, completion, and cancellation rates.",
        filters: ["Date range", "Harvester", "Farmer"],
        outputs: ["Status distribution", "Conversion rates", "Cancellation rate"],
    }
];

export const OperationReports: ReportMeta[] = [
    {
        id: "booking-volume",
        href: "/en/admin/mis/booking-volume",
        icon: <BarChart3 size={22} />,
        accentColor: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        textColor: "text-blue-700",
        category: "Bookings",
        title: "Booking Volume Over Time",
        description:
            "Track how many bookings are placed across any date range, broken down by your chosen time granularity. Identify peak seasons, slow periods, and growth trends at a glance.",
        filters: ["Date range", "Period (day / week / month)", "Status", "Harvester", "Farmer"],
        outputs: ["Period-by-period booking counts", "Revenue per period", "Summary KPI cards"],
    },
    {
        id: "booking-funnel",
        href: "/en/admin/mis/booking-funnel",
        icon: <TrendingUp size={22} />,
        accentColor: "text-aswenna-green",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        textColor: "text-green-700",
        category: "Bookings",
        title: "Booking Status Funnel",
        description:
            "Understand how bookings move through the lifecycle from REQUESTED to COMPLETED. See exactly where drop-offs happen and calculate confirmation, completion, and cancellation rates.",
        filters: ["Date range", "Harvester", "Farmer"],
        outputs: ["Status distribution", "Conversion rates", "Cancellation rate"],
    }
];