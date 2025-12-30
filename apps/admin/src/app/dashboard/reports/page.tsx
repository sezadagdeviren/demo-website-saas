'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Download, Calendar, RefreshCw, AlertCircle, Activity } from 'lucide-react';
import { adminApi } from '@/lib/api-client';

const ReportCharts = dynamic(() => import('@/components/reports/ReportCharts'), {
    ssr: false,
    loading: () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-[400px] w-full animate-pulse bg-gray-50 rounded-xl border border-gray-200" />
            <div className="h-[400px] w-full animate-pulse bg-gray-50 rounded-xl border border-gray-200" />
        </div>
    )
});

export default function ReportsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [revenueData, setRevenueData] = useState<any[]>([]);
    const [growthData, setGrowthData] = useState<any[]>([]);
    const [dateFilter, setDateFilter] = useState('30');
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(endDate.getDate() - parseInt(dateFilter));

            const params = {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
            };

            const [revenueRes, growthRes] = await Promise.all([
                adminApi.getRevenueStats(params),
                adminApi.getGrowthStats(params),
            ]);

            if (revenueRes.data.status === 'success') {
                setRevenueData(revenueRes.data.data);
            }

            if (growthRes.data.status === 'success') {
                setGrowthData(growthRes.data.data);
            }
        } catch (err: any) {
            console.error('Error fetching report data:', err);
            setError('Failed to load report data');
        } finally {
            setLoading(false);
        }
    }, [dateFilter]);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchData();
    }, [router, fetchData]);

    const handleExport = (type: 'users' | 'sites' | 'payments') => {
        const url = adminApi.exportReport(type);
        window.open(url, '_blank');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
                    <p className="mt-2 text-gray-600">Detailed insights into platform performance</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <select
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-600"
                        >
                            <option value="7">Last 7 Days</option>
                            <option value="30">Last 30 Days</option>
                            <option value="90">Last 90 Days</option>
                            <option value="365">Last Year</option>
                        </select>
                    </div>

                    <div className="relative group">
                        <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors">
                            <Download className="h-4 w-4" />
                            Export
                        </button>
                        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                            <button
                                onClick={() => handleExport('users')}
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
                            >
                                Export Users (CSV)
                            </button>
                            <button
                                onClick={() => handleExport('sites')}
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                                Export Sites (CSV)
                            </button>
                            <button
                                onClick={() => handleExport('payments')}
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-b-lg"
                            >
                                Export Payments (CSV)
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={fetchData}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                        title="Refresh"
                    >
                        <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
                    <AlertCircle className="h-5 w-5" />
                    <p>{error}</p>
                </div>
            )}

            <ReportCharts
                revenueData={revenueData}
                growthData={growthData}
                loading={loading}
            />

            <div className="bg-purple-50 border border-purple-100 rounded-xl p-6 flex items-start gap-4">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
                    <Activity className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                    <h3 className="text-purple-900 font-semibold mb-1">Coming Soon: Advanced Analytics</h3>
                    <p className="text-purple-700 text-sm">
                        We are working on adding Subscription Churn, Site Performance metrics, and API Usage reporting to provide even deeper insights into your platform.
                    </p>
                </div>
            </div>
        </div>
    );
}
