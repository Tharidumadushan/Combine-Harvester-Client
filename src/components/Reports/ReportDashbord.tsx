'use client';

import React from 'react';
import Overview from './Overview/Overview';
import BookingsRevenue from './BookingsRevenue/BookingsRevenue';
import OperationalInsights from './OperationalInsights/OperationalInsights';

const ReportDashboard: React.FC = () => {
    return (
        <div className="p-20 space-y-8  min-h-screen">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Reports Dashboard</h1>
                <p className="text-gray-500">Monitor system performance and analytics</p>
            </div>

            <Overview />

            <BookingsRevenue />
            
            <OperationalInsights/>
            {/* <Operations /> */}
            {/* <SystemSection /> */}
        </div>
    );
};

export default ReportDashboard;