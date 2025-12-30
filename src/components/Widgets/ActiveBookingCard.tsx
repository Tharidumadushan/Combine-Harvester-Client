import { Booking } from "@/types/booking";
import { User, UserResponse } from "@/types/userData";
import { Calendar } from "lucide-react";

// Need to get the booking from DB
const booking = {
    booking_id: 20,
    farmer_id: 10,
    harvester_id: 20,
    field_id: 10,
    pricing_id: 10,
    booking_status: 'REQUESTED',
    calculated_cost: 14500,
    start_time: '10:30',
    end_time: "14:30",
    created_at: 'string',
    updated_at: 'string',
    // Optional relations for UI display
    Harvester: { model_name: "Kubota H400"},
    Field: { field_name: 20 }
  }

const ActiveBookingCard = ({ user }: { user: UserResponse }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
    <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
      <Calendar className="w-5 h-5 text-amber-500" /> Upcoming Booking
    </h3>
    {booking ? (
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-semibold text-gray-700">{booking.harvester_id}</p>
          <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
            booking.booking_status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {booking.booking_status}
          </span>
        </div>
        <p className="text-xs text-gray-500">Date: {new Date(booking.start_time).toLocaleDateString()}</p>
      </div>
    ) : (
      <p className="text-sm text-gray-400 italic">No upcoming bookings scheduled.</p>
    )}
  </div>
);
export default ActiveBookingCard;