"use client";

import { Booking, BookingWidget } from "@/types/booking";
import React from "react";
import toast from "react-hot-toast";
import api from "@/services/api";
import axios from "axios";
import {
  Calendar,
  MapPin,
  Tractor,
  Clock,
  Banknote,
  Ruler,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  booking: BookingWidget;
  onRefresh: ()=> Promise<void>;
}

const BookingCardHO: React.FC<Props> = ({ booking , onRefresh }) => {
  const start = new Date(booking.booking_time_range[0].value);
  const end = new Date(booking.booking_time_range[1].value);
  const Router = useRouter();

  const isPending = booking.booking_status === "REQUESTED";

  const getStatusColor = () => {
    switch (booking.booking_status) {
      case "REQUESTED":
        return "bg-amber-100 text-amber-700";
      case "CONFIRMED":
        return "bg-green-100 text-green-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";
      case "COMPLETED":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.put(`/bookings/${id}/reject`);
      toast.success("Booking rejected");
      onRefresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Reject failed");
      } else {
        toast.error("Unexpected error");
      }
    }
  };

  const handleAccept = async (id: string) => {
    try {
      await api.put(`/bookings/${id}/accept`);
      toast.success("Booking accepted");
      onRefresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Accept failed");
      } else {
        toast.error("Unexpected error");
      }
    }
  };

  return (
    <div className='glass-widget rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all'>

      {/* Top Section */}
      <div className="flex justify-between items-center">
        <span className={`px-4 py-1 text-xs font-semibold rounded-full ${getStatusColor()}`}>
          {booking.booking_status.replace("_", " ")}
        </span>

        <div className="text-right">
          <p className="text-2xl font-bold text-green-600 flex items-center gap-1">
            <Banknote size={18} />
            {booking.calculated_cost} Rs
          </p>
          <p className="text-xs text-gray-400">
            Ref: ...{booking.booking_id.slice(-6)}
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Field (Very Important for Owner) */}
        <div className="flex gap-3 items-start">
          <MapPin className="text-amber-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Field
            </p>
            <p className="text-base font-semibold text-gray-800">
              {booking.Field?.field_name}
            </p>
            <p className="text-sm text-gray-500 flex items-center gap-1">
              <Ruler size={14} />
              {booking.Field?.calculated_area_acres} Acres
            </p>
          </div>
        </div>

        {/* Harvester */}
        <div className="flex gap-3 items-start">
          <Tractor className="text-green-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Harvester
            </p>
            <p className="text-base font-semibold text-gray-800">
              {booking.Harvester?.model_name}
            </p>
            <p className="text-sm text-gray-500">
              Capacity: {booking.Harvester?.capacity}
            </p>
          </div>
        </div>

        {/* Date */}
        <div className="flex gap-3 items-start">
          <Calendar className="text-blue-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Date
            </p>
            <p className="text-base font-semibold text-gray-800">
              {start.toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Time */}
        <div className="flex gap-3 items-start">
          <Clock className="text-purple-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Time Slot
            </p>
            <p className="text-base font-semibold text-gray-800">
              {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} 
              {" - "}
              {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>

      </div>

      {/* Action Buttons */}
      {isPending && (
        <div className="flex gap-4 pt-4 border-t">
          <button
            onClick={() => handleReject(booking.booking_id)}
            className="flex-1 py-3 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition"
          >
            Reject
          </button>
          <button
            onClick={() => handleAccept(booking.booking_id)}
            className="flex-1 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 transition"
          >
            Accept
          </button>
        </div>
      )}

      <div className="mt-6 pt-4 ">
          <button
            className="w-full py-3 rounded-xl bg-green-50  font-semibold hover:bg-green-100 transition"
            onClick={()=>Router.push(`/en/booking/bookingdetails/${booking.booking_id}`)}
          >
            View Details
          </button>
        </div>
    </div>
  );
};

export default BookingCardHO;
