'use client';

import React, { useCallback, useEffect, useState } from "react";
import { BookingWidget } from "@/types/booking";
import api from "@/services/api";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft } from "lucide-react";
import { useRouter } from 'next/navigation';
import BookingCardFM from "./BookingCardFM/BookingCardFM";
import BookingCardHO from "./BookingCardHO/BookingCardHO";

const MyBookingList: React.FC = () => {
    const [bookings, setBookings] = useState<BookingWidget[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const Router = useRouter();


    const fetchBookings = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get(`/bookings`);
            const data: BookingWidget[] = Array.isArray(res.data)
                ? res.data
                : [];
            setBookings(data);
        } catch (err) {
            toast.error("Failed to load booking data");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);


    if (loading) return <div className="p-8 text-center">Loading your bookings...</div>;

    // if (user?.role === 'HARVESTER_OWNER') {
    return (
        <>
            <div className="max-w-3xl bg-gray-50/50 rounded-xl mx-auto p-4 ">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => Router.push("/en/dashboard")} className="p-2 hover:bg-gray-100 rounded-full transition">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h1 className="text-2xl font-bold text-gray-900">
                            My Bookings
                        </h1>
                    </div>
                </div>

                {user?.role === 'HARVESTER_OWNER' ? (
                    <>
                        <div className="space-y-4">
                            {bookings.length > 0 ? (
                                bookings.map((booking) => (
                                    <BookingCardHO
                                        key={booking.booking_id}
                                        booking={booking}
                                        onRefresh={fetchBookings}
                                    />
                                ))
                            ) : (
                                <p className="text-gray-500 italic">No bookings found.</p>
                            )}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="space-y-4">
                            {bookings.length > 0 ? (
                                bookings.map((booking) => (
                                    <BookingCardFM
                                        key={booking.booking_id}
                                        booking={booking}
                                        onRefresh={fetchBookings}
                                    />
                                ))
                            ) : (
                                <p className="text-gray-500 italic">No bookings found.</p>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>)


    // }
    // else {
    //     return (
    //         <div className='max-w-2xl mx-auto p-4 min-h-screen'>
    //             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
    //                 {/* Header */}
    //                 <div className="flex items-center gap-4">
    //                     <button onClick={() => Router.push("en/dashboard")} className="p-2 hover:bg-gray-100 rounded-full transition">
    //                         <ArrowLeft className="w-6 h-6" />
    //                     </button>
    //                     <h1 className="text-2xl font-bold text-gray-900">
    //                         My Bookings
    //                     </h1>
    //                 </div>
    //             </div>
    //             <div className="space-y-4">
    //                 {bookings.length > 0 ? (
    //                     bookings.map((booking) => (
    //                         <BookingCardFM
    //                             key={booking.booking_id}
    //                             booking={booking}
    //                             onRefresh={fetchBookings}
    //                         />
    //                     ))
    //                 ) : (
    //                     <p className="text-gray-500 italic">No bookings found.</p>
    //                 )}
    //             </div>
    //         </div>
    //     );
    // }
};

export default MyBookingList;