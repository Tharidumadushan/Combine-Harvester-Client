import { Booking, BookingWidget } from "@/types/booking";
import { User, UserResponse } from "@/types/userData";
import { Calendar,  Clock, Tractor, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import toast from "react-hot-toast";

const ActiveBookingCard: React.FC = () => {
  const [bookings, setBookings] = useState<BookingWidget[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();


  useEffect(() => {
    const fetchBooking = async () => {
      setLoading(true); // Ensure loading starts as true
      try {
        const res = await api.get<BookingWidget[]>("/bookings");
        setBookings(res.data);
      } catch (err) {
        toast.error("Failed to load booking data");
      } finally {
        setLoading(false); // Only stop loading AFTER the data is set or fails
      }
    };
    fetchBooking();
  }, []);

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-amber-500" />
          Upcoming Bookings
        </h3>
        <span className="text-xs text-gray-400">
          {bookings.length} scheduled
        </span>
      </div>

      {bookings.length > 0 ? (
        <div className="max-h-[220px] overflow-y-auto space-y-4 pr-2 scroll-smooth snap-y snap-mandatory">

          {bookings.map((book) => {
            const start = new Date(book.booking_time_range[0].value);
            const end = new Date(book.booking_time_range[1].value);

            return (
              <div
                key={book.booking_id}
                className="snap-start p-4 rounded-xl border border-gray-100 bg-gray-50 hover:shadow-md transition-all duration-200"
              >
                {/* Top Row */}
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Tractor className="w-4 h-4 text-amber-500" />
                    <p className="text-sm font-semibold text-gray-800">
                      {book.Harvester.model_name}
                    </p>
                  </div>

                  <span
                    className={`px-2 py-1 text-[10px] font-semibold rounded-full uppercase tracking-wide ${
                      book.booking_status === "CONFIRMED"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {book.booking_status}
                  </span>
                </div>

                {/* Date */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                  <Calendar className="w-3 h-3" />
                  {start.toLocaleDateString(undefined, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </div>

                {/* Time */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <Clock className="w-3 h-3" />
                  {start.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  -{" "}
                  {end.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">
                    Capacity:{" "}
                    <span className="font-medium text-gray-700">
                      {book.Harvester.capacity} kg
                    </span>
                  </span>

                  <span className="flex items-center gap-1 font-semibold text-gray-800">
                    {Number(book.calculated_cost).toLocaleString()} Rs
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-400 text-sm">
          No upcoming bookings scheduled.
        </div>
      )}
    </div>
  );


}

export default ActiveBookingCard;