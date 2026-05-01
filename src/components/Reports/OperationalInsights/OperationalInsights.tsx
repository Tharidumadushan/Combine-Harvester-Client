'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import { Loader2, AlertCircle } from 'lucide-react';
import ChartCard from '../charts/ChartCard';
import AvailabilityWidget from '../charts/AvailabilityWidget';
import HorizontalBarList from '../charts/HorizontalBarList';
import FancyBarChart from '../charts/CustomBarChart';
import { AvailabilityVsBookings, FieldUtilizationItem, HarvesterPerformanceItem, HarvesterUtilizationItem, IdleHarvesterItem } from '@/types/reports';

const OperationalInsights: React.FC = () => {
    const [utilization, setUtilization] = useState<HarvesterUtilizationItem[]>([]);
    const [performance, setPerformance] = useState<HarvesterPerformanceItem[]>([]);
    const [fieldUtil, setFieldUtil] = useState<FieldUtilizationItem[]>([]);
    const [availability, setAvailability] = useState<AvailabilityVsBookings>();
    const [idle, setIdle] = useState<IdleHarvesterItem[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            setLoading(true);

            const [
                utilRes,
                perfRes,
                fieldRes,
                availRes,
                idleRes
            ] = await Promise.all([
                api.get('/reports/harvester-utilization'),
                api.get('/reports/harvester-performance'),
                api.get('/reports/field-utilization'),
                api.get('/reports/availability-vs-bookings'),
                api.get('/reports/idle-harvesters')
            ]);

            // Transform names for charts
            const utilData = utilRes.data.map((d: HarvesterUtilizationItem) => ({
                name: d.Harvester?.model_name,
                value: Number(d.total_bookings)
            }));

            const perfData = perfRes.data.map((d: HarvesterPerformanceItem) => ({
                name: d.Harvester?.model_name,
                value: Number(d.total_revenue)
            }));

            const fieldData = fieldRes.data.map((d: FieldUtilizationItem) => ({
                name: d.Field?.field_name,
                value: Number(d.total_bookings)
            }));

            const idleData = idleRes.data.map((d: IdleHarvesterItem) => ({
                model_name: d.model_name,
                total_bookings: Number(d.total_bookings)
            }));

            setUtilization(utilData);
            setPerformance(perfData);
            setFieldUtil(fieldData);
            setAvailability(availRes.data);
            setIdle(idleData);

        } catch (err) {
            setError('Failed to load operational insights');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="animate-spin" size={18} />
                Loading operational insights...
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center gap-2 text-red-500">
                <AlertCircle size={18} />
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-700">
                Operational Insights
            </h2>

            {/* Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <ChartCard title="Harvester Utilization">
                    <FancyBarChart
                        data={utilization}
                        xKey="name"
                        yKey="value"
                    />
                </ChartCard>

                <ChartCard title="Harvester Performance">
                    <FancyBarChart
                        data={performance}
                        xKey="name"
                        yKey="value"
                        color="#10b981"
                    />
                </ChartCard>

                <ChartCard title="Field Utilization">
                    <FancyBarChart
                        data={fieldUtil}
                        xKey="name"
                        yKey="value"
                        color="#f59e0b"
                    />
                </ChartCard>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {availability && (
                    <ChartCard title="Availability vs Bookings">
                        <AvailabilityWidget
                            totalSlots={availability.total_availability_slots}
                            totalBookings={availability.total_bookings}
                        />
                    </ChartCard>
                )}

                <ChartCard title="Idle Harvesters">
                    <HorizontalBarList data={idle} />
                </ChartCard>
            </div>
        </div>
    );
};

export default OperationalInsights;