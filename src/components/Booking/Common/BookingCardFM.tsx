"use client";

import { Booking, BookingWidget } from "@/types/booking";
import React from "react";
import api from "@/services/api";
import toast from "react-hot-toast";
import axios from "axios";
import {
  Calendar,
  MapPin,
  Tractor,
  Clock,
  Banknote,
} from "lucide-react";

interface Props {
  booking: BookingWidget;
  onRefresh: ()=> Promise<void>;
}

const BookingCardFM: React.FC<Props> = ({ booking,onRefresh }) => {
  const startDate = new Date(
    booking.booking_time_range[0].value
  );

  const endDate = new Date(
    booking.booking_time_range[1].value
  );

  const isEditable =
    booking.booking_status === "REQUESTED" ||
    booking.booking_status === "CONFIRMED";

const getStatusColor = () => {
  switch (booking.booking_status) {
    case "REQUESTED":
      return "bg-amber-100 text-amber-700 border border-amber-200";

    case "CONFIRMED":
      return "bg-green-100 text-green-700 border border-green-200";

    case "REJECTED":
      return "bg-red-100 text-red-700 border border-red-200";

    case "CANCELLED_BY_FARMER":
      return "bg-gray-100 text-gray-600 border border-gray-200";

    case "CANCELLED_BY_OWNER":
      return "bg-slate-200 text-slate-700 border border-slate-300";

    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-700 border border-blue-200";

    case "COMPLETED":
      return "bg-emerald-100 text-emerald-700 border border-emerald-200";

    default:
      return "bg-gray-100 text-gray-600";
  }
};


  const handleCancel = async (id: string) => {
    try {
      await api.put(`/bookings/${id}/cancel`);
      toast.success("Booking cancelled successfully!");
      onRefresh();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Cancel failed");
      } else {
        toast.error("Unexpected error");
      }
    }
  };

  return (
    <div className='glass-widget rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all'>

      {/* Top Section */}
      <div className="flex justify-between items-center mb-5">
        <span
          className={`px-4 py-1 text-xs font-semibold rounded-full ${getStatusColor()}`}
        >
          {booking.booking_status}
        </span>

        <div className="text-right">
          <p className="text-2xl font-bold text-green-600">
            {booking.calculated_cost} Rs
          </p>
          <p className="text-xs text-gray-400">
            Ref: ...{booking.booking_id.slice(-6)}
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Harvester Info */}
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

        {/* Field Info */}
        <div className="flex gap-3 items-start">
          <MapPin className="text-amber-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Field
            </p>
            <p className="text-base font-semibold text-gray-800">
              {booking.Field?.field_name}
            </p>
            <p className="text-sm text-gray-500">
              {booking.Field?.calculated_area_acres} Acres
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
              {startDate.toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Time */}
        <div className="flex gap-3 items-start">
          <Clock className="text-purple-600 mt-1" size={20} />
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">
              Time
            </p>
            <p className="text-base font-semibold text-gray-800">
              {startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} 
              {" - "}
              {endDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>

      </div>

      {/* Action */}
      {isEditable && (
        <div className="mt-6 pt-4 border-t">
          <button
            onClick={() => handleCancel(booking.booking_id)}
            className="w-full py-3 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition"
          >
            {booking.booking_status === "REQUESTED"
              ? "Cancel Booking"
              : "Request Cancellation"}
          </button>
        </div>
      )}
    </div>
  );
};

export default BookingCardFM;