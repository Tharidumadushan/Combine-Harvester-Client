'use client'

import api from "@/services/api";
import { BookingWidget } from "@/types/booking";
import { UserResponse } from "@/types/userData";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
    Calendar,
    MapPin,
    User,
    Phone,
    Mail,
    Tractor,
    Maximize2,
    Wallet,
    Clock,
    AlertCircle,
    FileText,
    Map as MapIcon,
    ArrowRight
} from "lucide-react";
import HarvesterInfo from "./HarvesterInfo";
import FieldInfo from "./FieldInfo";
import UserProfileInfo from "./UserProfileInfo";
import AvailabilityInfo from "./AvailabilityInfo";

interface Props {
    bookingId: string
}

const BookingDetails: React.FC<Props> = ({ bookingId }) => {

    const [booking, setBooking] = useState<BookingWidget>();
    const [loading, setLoading] = useState<boolean>(true);
    const [userResponce, setuserResponce] = useState<UserResponse>();

    const fetchBookingDetails = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/bookings/${bookingId}`);
            const data: BookingWidget = res.data[0];
            setBooking(data);

            if (data.farmer_id) {
                await fetchuserResponce(data.farmer_id);
            }
        } catch {
            toast.error("Failed to load booking data");
        } finally {
            setLoading(false);
        }
    }

    const fetchuserResponce = async (userId: string) => {
        try {
            const res = await api.get(`/users/me/${userId}`);
            const data: UserResponse = res.data;
            setuserResponce(data);
        } catch {
            toast.error("Failed to load user profile");
        }
    }

    useEffect(() => {
        fetchBookingDetails();
    }, [bookingId]);

    // --- Helpers ---
    const getStatusStyle = (status?: string) => {
        switch (status) {
            case "CONFIRMED": return "bg-white/20 text-white border-white/40 shadow-sm";
            case "PENDING":
            case "REQUESTED": return "bg-amber-400/20 text-amber-100 border-amber-400/40";
            case "CANCELLED": return "bg-red-500/20 text-red-100 border-red-500/40";
            default: return "bg-white/10 text-white/80 border-white/20";
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <Tractor className="w-12 h-12 text-aswenna-green animate-bounce" />
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest animate-pulse">Loading Job Details...</p>
            </div>
        );
    }

    if (!booking) {
        return <div className="p-6 text-center text-gray-500 font-bold">Booking not found.</div>;
    }

    const startDate = new Date(booking.booking_time_range?.[0]?.value);
    const endDate = new Date(booking.booking_time_range?.[1]?.value);

    return (
        <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* 1. HERO CARD (Header + Cost - Modern Green Gradient) */}
            <section className="relative rounded-[2rem] p-6 text-white shadow-xl overflow-hidden bg-gradient-to-br from-aswenna-green via-[#2e7d32] to-[#1b5e20]">

                {/* subtle glow */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_40%)]" />
                <div className="relative z-10 flex justify-between items-start mb-6">

                    <div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border backdrop-blur-md ${getStatusStyle(booking.booking_status)}`}>
                            <AlertCircle size={12} />
                            {booking.booking_status}
                        </span>

                        <p className="text-[10px] text-green-100/80 font-mono mt-3 uppercase tracking-wider">
                            Ref: {booking.booking_id.split('-')[0]}
                        </p>
                    </div>

                    <div className="p-3 bg-white/15 rounded-2xl backdrop-blur-md border border-white/20">
                        <Wallet size={22} />
                    </div>
                </div>

                <div className="relative z-10">
                    <p className="text-[10px] text-green-100 uppercase tracking-widest font-bold mb-1">
                        Estimated Cost
                    </p>

                    <div className="flex items-baseline gap-2">

                        <span className="text-lg font-bold text-green-200">Rs.</span>

                        <span className="text-4xl font-black tracking-tight">
                            {parseFloat(booking.calculated_cost).toLocaleString()}
                        </span>

                    </div>
                </div>

            </section>

            {/* 2. SCHEDULE TICKET */}
            <AvailabilityInfo end={endDate} start={startDate}/>

            {/* 3. FARMER PROFILE (Centered & Actionable) */}
            {userResponce && <UserProfileInfo userData={userResponce} />}
            
            {/* Field Target */}
            <FieldInfo field={booking.Field}/>

            {/* Harvester Info */}
            <HarvesterInfo Harvester={booking.Harvester}/>
        </div>
    );
}

export default BookingDetails;