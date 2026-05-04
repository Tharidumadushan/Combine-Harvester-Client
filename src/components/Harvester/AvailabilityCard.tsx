import { HarvesterAvailability } from "@/types/harvester";
import { Clock, Info, ArrowRight, CalendarDays } from "lucide-react";

interface AvailabilityProps {
  Availabilities?: HarvesterAvailability[];
}

// Formats duration between two ISO strings into "Xd Yh Zm"
function formatDuration(startIso: string, endIso: string): string {
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  const totalMins = Math.round(ms / 60_000);
  const days = Math.floor(totalMins / 1440);
  const hrs  = Math.floor((totalMins % 1440) / 60);
  const mins = totalMins % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hrs > 0)  parts.push(`${hrs}h`);
  if (mins > 0 && days === 0) parts.push(`${mins}m`); // skip minutes for multi-day
  return parts.join(" ") || "< 1m";
}

function isMultiDay(startIso: string, endIso: string): boolean {
  return (
    new Date(startIso).toDateString() !== new Date(endIso).toDateString()
  );
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtYear(iso: string): string {
  return String(new Date(iso).getFullYear());
}

const Availability: React.FC<AvailabilityProps> = ({ Availabilities }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11]">
        <h2 className="flex items-center gap-2 text-[#EAF3DE] font-semibold text-sm">
          <Clock size={15} className="text-[#EAF3DE]" />
          Availability schedule
        </h2>
        <span className="text-[11px] font-medium text-[#EAF3DE] bg-white/15 border border-white/25 rounded-full px-2.5 py-0.5">
          {Availabilities?.length ?? 0} slot{Availabilities?.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Slot list */}
      <div className="p-3 space-y-3 max-h-[420px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#C0DD97] scrollbar-track-transparent">
        {Availabilities?.length ? (
          Availabilities.map((avail, index) => {
            const sv = avail.availability_range[0].value;
            const ev = avail.availability_range[1].value;
            const multi = isMultiDay(sv, ev);
            const dur = formatDuration(sv, ev);
            const daySpan = Math.ceil(
              (new Date(ev).getTime() - new Date(sv).getTime()) / (1000 * 60 * 60 * 24)
            );

            return (
              <div
                key={avail.availability_id}
                className="border border-[#C0DD97] rounded-xl overflow-hidden"
              >
                {/* Slot header */}
                <div className="flex items-center justify-between px-3 py-2 bg-[#EAF3DE]">
                  <span className="text-[10px] font-semibold text-[#3B6D11] uppercase tracking-widest">
                    Slot {index + 1}
                  </span>
                  <span className="text-[10px] font-semibold text-[#EAF3DE] bg-[#3B6D11] rounded-full px-2.5 py-0.5">
                    {dur}
                  </span>
                </div>

                {/* Start / End display */}
                <div className="grid grid-cols-[1fr_20px_1fr] items-center gap-2 px-3 py-3">

                  {/* Start */}
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] font-semibold uppercase tracking-widest text-gray-400">
                      Start
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      {fmtDate(sv)}
                    </span>
                    <span className="text-xs font-medium text-[#3B6D11]">
                      {fmtTime(sv)}
                    </span>
                    {multi && (
                      <span className="text-[10px] text-gray-400">{fmtYear(sv)}</span>
                    )}
                  </div>

                  {/* Arrow */}
                  <ArrowRight size={15} className="text-[#3B6D11]" />

                  {/* End */}
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-[9px] font-semibold uppercase tracking-widest text-gray-400">
                      End
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      {fmtDate(ev)}
                    </span>
                    <span className="text-xs font-medium text-[#3B6D11]">
                      {fmtTime(ev)}
                    </span>
                    {multi && (
                      <span className="text-[10px] text-gray-400">{fmtYear(ev)}</span>
                    )}
                  </div>

                </div>

                {/* Footer meta */}
                <div className="flex items-center gap-3 px-3 py-2 border-t border-[#C0DD97] bg-[#EAF3DE]/30">
                  <span className="flex items-center gap-1 text-[10px] text-[#3B6D11] font-medium">
                    <Clock size={11} />
                    {dur} total
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-[#3B6D11] font-medium">
                    <CalendarDays size={11} />
                    {multi ? `${daySpan} day span` : "Same day"}
                  </span>
                </div>

              </div>
            );
          })
        ) : (
          <div className="text-center py-10">
            <div className="inline-flex p-3 rounded-full bg-gray-50 text-gray-300 mb-3">
              <Info size={22} />
            </div>
            <p className="text-xs text-gray-400 italic">
              No availability slots listed for this machine.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};

export default Availability;