// BookingStepIndicator.tsx
import { Check } from "lucide-react";

interface Props { currentStep: 1 | 2 | 3; }

const STEPS = ["Select", "Review", "Receipt"] as const;

const BookingStepIndicator: React.FC<Props> = ({ currentStep }) => (
  <div className="flex items-center px-1 mb-5">
    {STEPS.map((label, i) => {
      const step = (i + 1) as 1 | 2 | 3;
      const done = step < currentStep;
      const active = step === currentStep;
      return (
        <div key={step} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium border-[1.5px] transition-colors
              ${done || active ? "bg-[#3B6D11] border-[#3B6D11] text-[#EAF3DE]" : "bg-[#EAF3DE] border-[#C0DD97] text-[#639922]"}`}
            >
              {done ? <Check size={12} /> : step}
            </div>
            <span className={`text-[10px] font-medium ${active ? "text-[#3B6D11]" : "text-gray-400"}`}>{label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`flex-1 h-[1.5px] mx-1 mb-4 ${done ? "bg-[#3B6D11]" : "bg-[#C0DD97]"}`} />
          )}
        </div>
      );
    })}
  </div>
);

export default BookingStepIndicator;