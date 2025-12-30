'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { adminApi } from '@/lib/api-client';
import { Activity } from 'lucide-react';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
// import { EcosystemCharts } from '@/components/dashboard/EcosystemCharts';
import { ActivityLog } from '@/components/dashboard/ActivityLog';
import { ControlHub } from '@/components/dashboard/ControlHub';

const EcosystemCharts = dynamic(() => import('@/components/dashboard/EcosystemCharts'), {
  ssr: false,
  loading: () => <div className="h-[430px] w-full animate-pulse bg-gray-50 rounded-[2.5rem] border border-gray-100" />
});

interface Stats {
  totalUsers: number;
  totalSites: number;
  revenue: number;
  growth: {
    users: number;
    sites: number;
    revenue: number;
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [growthData, setGrowthData] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [health, setHealth] = useState<any>(null);
  const [churnRate, setChurnRate] = useState<number | null>(null);
  const [dateFilter, setDateFilter] = useState('30');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - parseInt(dateFilter));

      const params = {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      };

      const [statsRes, activityRes, growthRes, revenueRes, healthRes, churnRes] = await Promise.all([
        adminApi.getStats(params),
        adminApi.getActivity(),
        adminApi.getGrowthStats({ endDate: endDate.toISOString() }),
        adminApi.getRevenueStats({ endDate: endDate.toISOString() }),
        adminApi.getHealth(),
        adminApi.getChurnRate(),
      ]);

      if (statsRes.data.status === 'success') {
        setStats(statsRes.data.data);
      }

      if (activityRes.data.status === 'success') {
        setActivities(activityRes.data.data);
      }

      if (growthRes.data.status === 'success') {
        setGrowthData(growthRes.data.data);
      }

      if (revenueRes.data.status === 'success') {
        setRevenueData(revenueRes.data.data);
      }

      if (healthRes.data.status === 'success') {
        setHealth(healthRes.data.data);
      }

      if (churnRes.data.status === 'success') {
        setChurnRate(churnRes.data.data.churnRate);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          <p className="text-gray-500 animate-pulse font-medium">Crunching platform data...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-gray-100">
          <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold text-lg">Platform Data Unavailable</p>
          <p className="text-gray-500 mt-1">We couldn&apos;t retrieve the dashboard statistics at this time.</p>
          <button onClick={() => fetchData()} className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
      <DashboardHeader
        dateFilter={dateFilter}
        setDateFilter={setDateFilter}
        onExport={handleExport}
      />

      <StatsGrid stats={stats} churnRate={churnRate} />

      <EcosystemCharts growthData={growthData} revenueData={revenueData} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ActivityLog activities={activities} />
        </div>
        <ControlHub health={health} />
      </div>
    </div>
  );
}
