'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Globe,
  Package,
  DollarSign,
  TrendingUp,
  Activity
} from 'lucide-react';
import { adminApi } from '@/lib/api-client';

interface Stats {
  totalUsers: number;
  totalSites: number;
  activeSites: number;
  demoSites: number;
  totalOrganizations: number;
  activeTemplates: number;
  revenue: number;
  growth: {
    users: number;
    sites: number;
    revenue: number;
  };
}

interface ActivityItem {
  id: string;
  action: string;
  siteName: string;
  user: string;
  timestamp: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);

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
      const [statsRes, activityRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getActivity(),
      ]);

      if (statsRes.data.status === 'success') {
        setStats(statsRes.data.data);
      }

      if (activityRes.data.status === 'success') {
        setActivity(activityRes.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      name: 'Total Users',
      value: stats.totalUsers,
      change: `+${stats.growth.users}%`,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      name: 'Active Sites',
      value: stats.activeSites,
      change: `+${stats.growth.sites}%`,
      icon: Globe,
      color: 'bg-green-500',
    },
    {
      name: 'Templates',
      value: stats.activeTemplates,
      change: '0%',
      icon: Package,
      color: 'bg-purple-500',
    },
    {
      name: 'Revenue',
      value: `$${stats.revenue.toLocaleString()}`,
      change: `+${stats.growth.revenue}%`,
      icon: DollarSign,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Platform Overview</h1>
        <p className="mt-2 text-gray-600">
          Welcome back, Super Admin! Here's what's happening with your platform.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div
            key={stat.name}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-green-600 font-medium">{stat.change}</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.name}</p>
              <p className="mt-1 text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Sites</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{stats.totalSites}</p>
          <p className="mt-1 text-sm text-gray-500">{stats.demoSites} demo</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Organizations</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{stats.totalOrganizations}</p>
          <p className="mt-1 text-sm text-gray-500">Active</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Demo Sites</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{stats.demoSites}</p>
          <p className="mt-1 text-sm text-gray-500">Free tier</p>
        </div>
      </div>

      {/* Recent Activity */}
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
              {activity.length > 0 ? (
                activity.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.user}</p>
                      <p className="text-sm text-gray-600">
                        {item.action === 'created_site' ? 'Created site' : item.action}: {item.siteName}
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
            <button className="w-full text-left px-4 py-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur">
              <p className="font-medium">View All Users</p>
              <p className="text-sm text-white/80">Manage user accounts</p>
            </button>
            <button className="w-full text-left px-4 py-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur">
              <p className="font-medium">Manage Templates</p>
              <p className="text-sm text-white/80">Add or edit templates</p>
            </button>
            <button className="w-full text-left px-4 py-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur">
              <p className="font-medium">View Reports</p>
              <p className="text-sm text-white/80">Platform analytics</p>
            </button>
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
