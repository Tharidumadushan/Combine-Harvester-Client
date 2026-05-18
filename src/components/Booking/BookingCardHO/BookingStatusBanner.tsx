import React from "react";
import { BookingStatus } from "@/types/booking";
import {
  AlertCircle, CheckCircle2, X, Zap,
  Check, Clock, AlertTriangle,
} from "lucide-react";

interface StatusMeta {
  bg: string;
  textColor: string;
  message: string;
  icon: React.ReactNode;
}

function getStatusMeta(status: BookingStatus): StatusMeta {
  const map: Record<BookingStatus, StatusMeta> = {
    REQUESTED: {
      bg: "bg-amber-50", textColor: "text-amber-800",
      message: "New booking request — accept or reject below",
      icon: <AlertCircle size={14} className="shrink-0" />,
    },
    CONFIRMED: {
      bg: "bg-[#EAF3DE]", textColor: "text-[#27500A]",
      message: "Booking confirmed — mark as in progress when work begins",
      icon: <CheckCircle2 size={14} className="shrink-0" />,
    },
    REJECTED: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "You rejected this booking",
      icon: <X size={14} className="shrink-0" />,
    },
    CANCELLED_BY_FARMER: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "This booking was cancelled by the farmer",
      icon: <X size={14} className="shrink-0" />,
    },
    CANCELLED_BY_OWNER: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "You cancelled this booking",
      icon: <X size={14} className="shrink-0" />,
    },
    CANCELLATION_REQUESTED: {
      bg: "bg-amber-50", textColor: "text-amber-800",
      message: "Farmer has requested a cancellation — review below",
      icon: <Clock size={14} className="shrink-0" />,
    },
    CANCELLATION_APPROVED: {
      bg: "bg-red-50", textColor: "text-red-800",
      message: "You approved the farmer's cancellation request",
      icon: <X size={14} className="shrink-0" />,
    },
    IN_PROGRESS: {
      bg: "bg-blue-50", textColor: "text-blue-800",
      message: "Harvest is in progress — waiting for farmer to mark complete",
      icon: <Zap size={14} className="shrink-0" />,
    },
    COMPLETED: {
      bg: "bg-[#EAF3DE]", textColor: "text-[#173404]",
      message: "Harvest completed successfully",
      icon: <Check size={14} className="shrink-0" />,
    },
  };
  return map[status];
}

interface Props { status: BookingStatus; }

const BookingStatusBanner: React.FC<Props> = ({ status }) => {
  const meta = getStatusMeta(status);
  return (
    <div className={`flex items-center gap-2 text-xs font-medium rounded-xl px-3 py-2 mb-4 ${meta.bg} ${meta.textColor}`}>
      {meta.icon}
      {meta.message}
    </div>
  );
};

export default BookingStatusBanner;