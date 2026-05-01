'use client';

import { IdleHarvesterItem } from "@/types/reports";

interface Props {
  data: IdleHarvesterItem[];
}

const HorizontalBarList: React.FC<Props> = ({ data }) => {
  const max = Math.max(...data.map(d => Number(d.total_bookings) || 1));

  return (
    <div className="space-y-3">
      {data.slice(0, 5).map((item, index) => {
        const width = (Number(item.total_bookings) / max) * 100;

        return (
          <div key={index}>
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>{item.model_name}</span>
              <span>{item.total_bookings}</span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HorizontalBarList;