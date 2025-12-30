'use client';

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface EcosystemChartsProps {
    growthData: any[];
    revenueData: any[];
}

export default function EcosystemCharts({ growthData, revenueData }: EcosystemChartsProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Main Growth Multi-Chart */}
            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-purple-500/5 border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Ecosystem Maturity</h2>
                        <p className="text-gray-500 text-sm font-medium">Correlation between user acquisition and site deployment.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                            <span className="text-xs font-bold text-gray-600">USERS</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            <span className="text-xs font-bold text-gray-600">SITES</span>
                        </div>
                    </div>
                </div>

                <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={growthData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    borderRadius: '20px',
                                    border: 'none',
                                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                                    padding: '16px'
                                }}
                                itemStyle={{ fontWeight: 700, fontSize: '14px' }}
                            />
                            <Line
                                type="monotone"
                                dataKey="users"
                                stroke="#8b5cf6"
                                strokeWidth={4}
                                dot={{ r: 0 }}
                                activeDot={{ r: 8, stroke: '#fff', strokeWidth: 4 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="sites"
                                stroke="#3b82f6"
                                strokeWidth={4}
                                dot={{ r: 0 }}
                                activeDot={{ r: 8, stroke: '#fff', strokeWidth: 4 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Revenue Multi-Chart */}
            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-blue-500/5 border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Financial Velocity</h2>
                        <p className="text-gray-500 text-sm font-medium">Global platform revenue trajectory over time.</p>
                    </div>
                    <div className="px-3 py-1 bg-emerald-50 rounded-full">
                        <span className="text-xs font-bold text-emerald-600">REAL-TIME SYNC</span>
                    </div>
                </div>

                <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#10b981" />
                                    <stop offset="100%" stopColor="#059669" />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
                                tickFormatter={(v) => `$${v}`}
                            />
                            <Tooltip
                                cursor={{ fill: '#f9fafb' }}
                                contentStyle={{
                                    backgroundColor: '#1f2937',
                                    borderRadius: '16px',
                                    border: 'none',
                                    color: '#fff',
                                    padding: '12px'
                                }}
                                itemStyle={{ color: '#fff', fontWeight: 700 }}
                                formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
                            />
                            <Bar
                                dataKey="revenue"
                                fill="url(#barGradient)"
                                radius={[10, 10, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
