'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Users, Globe, Building, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Stats {
  totalUsers: number;
  totalSites: number;
  activeSites: number;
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
  user: string;
  timestamp: string;
  siteName?: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const adminAuth = sessionStorage.getItem('adminAuth');
    if (!adminAuth) {
      router.push('/login');
      return;
    }

    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, activityRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getActivity(),
      ]);

      if (statsRes.data.status === 'success') {
        setStats(statsRes.data.data);
      }

      if (activityRes.data.status === 'success') {
        setActivities(activityRes.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mock chart data (replace with real API data later)
  const userGrowthData = [
    { name: 'Jan', users: 40 },
    { name: 'Feb', users: 65 },
    { name: 'Mar', users: 85 },
    { name: 'Apr', users: 120 },
    { name: 'May', users: 145 },
    { name: 'Jun', users: stats?.totalUsers || 180 },
  ];

  const siteGrowthData = [
    { name: 'Jan', sites: 12 },
    { name: 'Feb', sites: 25 },
    { name: 'Mar', sites: 38 },
    { name: 'Apr', sites: 52 },
    { name: 'May', sites: 68 },
    { name: 'Jun', sites: stats?.totalSites || 85 },
  ];

  const revenueData = [
    { name: 'Jan', revenue: 2400 },
    { name: 'Feb', revenue: 3800 },
    { name: 'Mar', revenue: 5200 },
    { name: 'Apr', revenue: 7100 },
    { name: 'May', revenue: 9500 },
    { name: 'Jun', revenue: stats?.revenue || 12450 },
  ];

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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome to your Super Admin dashboard
        </p>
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
                +{stats.growth.users}% this month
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
                +{stats.growth.sites}% this month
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
              <p className="text-sm font-medium text-gray-500">Organizations</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalOrganizations}</p>
              <p className="mt-1 text-sm text-gray-500">Active accounts</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Building className="h-6 w-6 text-green-600" />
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
                +{stats.growth.revenue}% this month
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
          <h2 className="text-lg font-semibold text-gray-900 mb-4">User Growth</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={userGrowthData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" stroke="#888888" />
              <YAxis stroke="#888888" />
              <Tooltip cursor={{ fill: 'transparent' }} />
              <Legend />
              <Line type="monotone" dataKey="users" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Site Growth</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={siteGrowthData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" stroke="#888888" />
              <YAxis stroke="#888888" />
              <Tooltip cursor={{ fill: 'transparent' }} />
              <Legend />
              <Bar dataKey="sites" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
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
              <Line type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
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
                activities.slice(0, 5).map((item: Activity) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.user}</p>
                      <p className="text-sm text-gray-600">
                        {item.action === 'created_site' ? 'Created site' : item.action}
                        {item.siteName ? `: ${item.siteName}` : ''}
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
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <p className="text-sm font-medium text-gray-900">API Server</p>
              <p className="text-xs text-gray-500">Operational</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Database</p>
              <p className="text-xs text-gray-500">Operational</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Storage</p>
              <p className="text-xs text-gray-500">Operational</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
