import React from "react";
import { BookingWidget } from "@/types/booking";
import { Tractor, MapPin, Calendar, Clock } from "lucide-react";
import { fmtDate, fmtTime } from "./constants";

interface Props {
  booking: BookingWidget;
}

const BookingInfoGrid: React.FC<Props> = ({ booking }) => {
  const sv = booking.booking_time_range[0].value;
  const ev = booking.booking_time_range[1].value;

  const tiles = [
    {
      icon: <Tractor size={11} />, label: "Harvester",
      value: booking.Harvester?.model_name,
      sub: `${booking.Harvester?.capacity} ac/hr`,
    },
    {
      icon: <MapPin size={11} />, label: "Field",
      value: booking.Field?.field_name,
      sub: `${booking.Field?.calculated_area_acres} acres`,
    },
    {
      icon: <Calendar size={11} />, label: "Date",
      value: fmtDate(sv), sub: null,
    },
    {
      icon: <Clock size={11} />, label: "Time slot",
      value: `${fmtTime(sv)} – ${fmtTime(ev)}`, sub: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 mb-4">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5"
        >
          <p className="flex items-center gap-1 text-[10px] text-gray-400 uppercase tracking-widest mb-1">
            {tile.icon}
            {tile.label}
          </p>
          <p className="text-xs font-medium text-gray-900">{tile.value}</p>
          {tile.sub && (
            <p className="text-[11px] text-gray-400 mt-0.5">{tile.sub}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default BookingInfoGrid;