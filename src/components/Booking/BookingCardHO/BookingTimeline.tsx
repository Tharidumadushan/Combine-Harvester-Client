import React from "react";
import { BookingStatus } from "@/types/booking";
import { X, Check } from "lucide-react";
import { TIMELINE_FLOW, CANCELLED_STATUSES } from "./constants";

interface Props {
  status: BookingStatus;
}

const BookingTimeline: React.FC<Props> = ({ status }) => {

  const isTerminal =
    status === "REJECTED"              ||
    status === "CANCELLATION_APPROVED" ||
    CANCELLED_STATUSES.includes(status);

  const activeIdx = TIMELINE_FLOW.findIndex((s) => s.key === status);

  const terminalLabel =
    status === "REJECTED"              ? "Rejected"              :
    status === "CANCELLED_BY_FARMER"   ? "Cancelled (farmer)"    :
    status === "CANCELLATION_APPROVED" ? "Cancellation approved" :
    "Cancelled (you)";

  const reachedIdx =
    status === "CANCELLED_BY_FARMER"   ||
    status === "CANCELLED_BY_OWNER"    ||
    status === "CANCELLATION_APPROVED"
      ? 1 : 0;

  const steps = isTerminal
    ? [
        ...TIMELINE_FLOW.slice(0, reachedIdx + 1),
        { key: status, label: terminalLabel } as typeof TIMELINE_FLOW[0],
      ]
    : TIMELINE_FLOW;

  return (
    <div className="flex items-start overflow-x-auto pb-1 mb-4 gap-0 scrollbar-none">
      {steps.map((step, i) => {
        const isLast         = i === steps.length - 1;
        const isTerminalNode = isTerminal && isLast;
        const done           = !isTerminal && i < activeIdx;
        const active         = !isTerminal && i === activeIdx;
        const termDone       = isTerminal && !isLast;

        return (
          <div key={step.key} className="flex items-start flex-1 min-w-[48px] relative">
            {i > 0 && (
              <div className={`absolute top-[10px] right-[calc(50%+11px)] left-0 h-[1.5px] ${
                isTerminalNode     ? "bg-red-300"   :
                (done || termDone) ? "bg-[#3B6D11]" : "bg-[#C0DD97]"
              }`} />
            )}
            <div className="flex flex-col items-center w-full gap-1 z-10">
              <div className={`w-[22px] h-[22px] rounded-full border-[1.5px] flex items-center justify-center transition-colors ${
                isTerminalNode
                  ? "bg-red-50 border-red-300"
                  : (done || termDone)
                    ? "bg-[#3B6D11] border-[#3B6D11]"
                    : active
                      ? "bg-[#EAF3DE] border-[#3B6D11] border-2"
                      : "bg-white border-[#C0DD97]"
              }`}>
                {isTerminalNode      && <X     size={10} className="text-red-500" />}
                {(done || termDone)  && <Check size={10} className="text-[#EAF3DE]" strokeWidth={3} />}
                {active && !done     && <div className="w-2 h-2 rounded-full bg-[#3B6D11]" />}
              </div>
              <span className={`text-[9px] font-medium text-center leading-tight whitespace-nowrap ${
                isTerminalNode     ? "text-red-600"   :
                active             ? "text-[#3B6D11]" :
                (done || termDone) ? "text-[#639922]" : "text-gray-400"
              }`}>
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BookingTimeline;