'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Users, Globe, Building, DollarSign, TrendingUp, Activity, Download, Calendar, Percent } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Stats {
  totalUsers: number;
  totalSites: number;
  totalOrganizations: number;
  revenue: number;
  growth: {
    users: number;
    sites: number;
    revenue: number;
  };
}

interface Activity {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  user: string;
  timestamp: string;
  metadata?: any;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [growthData, setGrowthData] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [health, setHealth] = useState<any>(null);
  const [churnRate, setChurnRate] = useState<number | null>(null);
  const [dateFilter, setDateFilter] = useState('30'); // Default 30 days

  useEffect(() => {
    const adminAuth = sessionStorage.getItem('adminAuth');
    if (!adminAuth) {
      router.push('/login');
      return;
    }

    fetchData();
  }, [router, dateFilter]);

  const fetchData = async () => {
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
  };

  const handleExport = (type: 'users' | 'sites' | 'payments') => {
    const url = adminApi.exportReport(type);
    window.open(url, '_blank');
  };

  const renderActivityAction = (item: Activity) => {
    const action = item.action.replace(/_/g, ' ').toLowerCase();
    const siteName = item.metadata?.name || item.metadata?.siteName;

    return (
      <span>
        {action.charAt(0).toUpperCase() + action.slice(1)}
        {siteName && <span className="font-semibold text-purple-600"> {siteName}</span>}
        {item.resource && !siteName && <span className="text-gray-500"> on {item.resource}</span>}
      </span>
    );
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Failed to load dashboard data</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome to your Super Admin dashboard
          </p>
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
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
              <p className="mt-1 text-sm text-green-600 flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                +{stats.growth.users}% period growth
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Sites</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalSites}</p>
              <p className="mt-1 text-sm text-green-600 flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                +{stats.growth.sites}% period growth
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Globe className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Churn Rate (30d)</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {churnRate !== null ? `${churnRate.toFixed(1)}%` : '...'}
              </p>
              <p className="mt-1 text-sm text-gray-500 flex items-center gap-1">
                <Percent className="h-4 w-4" />
                Cancellation rate
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Percent className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Revenue</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">${stats.revenue.toLocaleString()}</p>
              <p className="mt-1 text-sm text-green-600 flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                +{stats.growth.revenue}% period growth
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Platform Growth</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={growthData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" stroke="#888888" />
              <YAxis stroke="#888888" />
              <Tooltip cursor={{ fill: 'transparent' }} />
              <Legend />
              <Line type="monotone" dataKey="users" name="New Users" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="sites" name="New Sites" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Growth</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" stroke="#888888" />
              <YAxis stroke="#888888" tickFormatter={(value: number) => `$${value}`} />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
              />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Status Overview</h2>
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Total Users</span>
              <span className="font-bold">{stats.totalUsers}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Total Sites</span>
              <span className="font-bold">{stats.totalSites}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Organization Count</span>
              <span className="font-bold">{stats.totalOrganizations}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {activities.length > 0 ? (
                activities.slice(0, 10).map((item: Activity) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
                  >
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.user}</p>
                      <p className="text-sm text-gray-600">
                        {renderActivityAction(item)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl shadow-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/dashboard/users" className="block w-full text-left px-4 py-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur">
              <p className="font-medium">View All Users</p>
              <p className="text-sm text-white/80">Manage user accounts</p>
            </Link>
            <Link href="/dashboard/templates" className="block w-full text-left px-4 py-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur">
              <p className="font-medium">Manage Templates</p>
              <p className="text-sm text-white/80">Add or edit templates</p>
            </Link>
            <Link href="/dashboard/reports" className="block w-full text-left px-4 py-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur">
              <p className="font-medium">View Reports</p>
              <p className="text-sm text-white/80">Platform analytics</p>
            </Link>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">System Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${health?.api === 'operational' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            <div>
              <p className="text-sm font-medium text-gray-900">API Server</p>
              <p className="text-xs text-gray-500 uppercase">{health?.api || 'Checking...'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${health?.database === 'operational' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Database</p>
              <p className="text-xs text-gray-500 uppercase">{health?.database || 'Checking...'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${health?.storage === 'operational' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Storage</p>
              <p className="text-xs text-gray-500 uppercase">{health?.storage || 'Checking...'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
