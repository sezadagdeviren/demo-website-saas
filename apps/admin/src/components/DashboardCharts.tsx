'use client';

import React from 'react';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';

interface DashboardChartsProps {
    userGrowthData?: Array<{ date: string; users: number }>;
    siteCreationData?: Array<{ date: string; sites: number }>;
    templatePopularityData?: Array<{ name: string; count: number }>;
    revenueData?: Array<{ month: string; revenue: number }>;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function DashboardCharts({
    userGrowthData = [],
    siteCreationData = [],
    templatePopularityData = [],
    revenueData = [],
}: DashboardChartsProps) {
    // Default data for demo
    const defaultUserGrowthData = [
        { date: 'Jan', users: 45 },
        { date: 'Feb', users: 52 },
        { date: 'Mar', users: 61 },
        { date: 'Apr', users: 58 },
        { date: 'May', users: 72 },
        { date: 'Jun', users: 89 },
    ];

    const defaultSiteCreationData = [
        { date: 'Week 1', sites: 12 },
        { date: 'Week 2', sites: 18 },
        { date: 'Week 3', sites: 24 },
        { date: 'Week 4', sites: 19 },
    ];

    const defaultTemplateData = [
        { name: 'E-commerce', count: 45 },
        { name: 'Blog', count: 32 },
        { name: 'Portfolio', count: 28 },
        { name: 'Landing', count: 15 },
    ];

    const defaultRevenueData = [
        { month: 'Jan', revenue: 4200 },
        { month: 'Feb', revenue: 5100 },
        { month: 'Mar', revenue: 4800 },
        { month: 'Apr', revenue: 6300 },
        { month: 'May', revenue: 7100 },
        { month: 'Jun', revenue: 8500 },
    ];

    const userChart = userGrowthData.length > 0 ? userGrowthData : defaultUserGrowthData;
    const siteChart = siteCreationData.length > 0 ? siteCreationData : defaultSiteCreationData;
    const templateChart = templatePopularityData.length > 0 ? templatePopularityData : defaultTemplateData;
    const revenueChart = revenueData.length > 0 ? revenueData : defaultRevenueData;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            {/* User Growth Line Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">User Growth</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={userChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                            }}
                        />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="users"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={{ fill: '#3b82f6', r: 4 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Site Creation Timeline Bar Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Site Creation</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={siteChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                            }}
                        />
                        <Legend />
                        <Bar dataKey="sites" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Template Popularity Pie Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Template Popularity</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={templateChart}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="count"
                        >
                            {templateChart.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                            }}
                        />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Revenue Line Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={revenueChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                            }}
                            formatter={(value: number) => [`$${value}`, 'Revenue']}
                        />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#8b5cf6"
                            strokeWidth={2}
                            dot={{ fill: '#8b5cf6', r: 4 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
