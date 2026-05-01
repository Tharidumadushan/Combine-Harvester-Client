'use client';

interface Props {
    totalSlots: number;
    totalBookings: number;
}

const AvailabilityWidget: React.FC<Props> = ({
    totalSlots,
    totalBookings
}) => {
    const percentage = Math.round((totalBookings / totalSlots) * 100);

    return (
        <div className="flex flex-col items-center justify-center space-y-2">
            <div className="text-3xl font-bold text-gray-800">
                {percentage}%
            </div>

            <p className="text-sm text-gray-500">
                Utilization
            </p>

            <div className="w-full text-xs text-gray-500 mt-2">
                {totalBookings} bookings / {totalSlots} slots
            </div>

            <div className="w-full bg-gray-200 h-2 rounded-full mt-1">
                <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
};

export default AvailabilityWidget;