'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Users, Globe, Building, DollarSign, TrendingUp, Activity, Download, Calendar, Percent, Server } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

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
          <p className="text-gray-500 mt-1">We couldn't retrieve the dashboard statistics at this time.</p>
          <button onClick={() => fetchData()} className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header section with Glassmorphism */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-blue-900 p-8 text-white shadow-2xl">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold tracking-tight">Platform Command Center</h1>
            <p className="text-purple-100 text-lg opacity-90 max-w-xl">
              Hello Super Admin! Monitor, manage, and scale the entire SaaS ecosystem from one unified interface.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-1 shadow-inner">
              <button
                onClick={() => setDateFilter('7')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${dateFilter === '7' ? 'bg-white text-purple-900 shadow-lg' : 'text-white hover:bg-white/5'}`}
              >
                7D
              </button>
              <button
                onClick={() => setDateFilter('30')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${dateFilter === '30' ? 'bg-white text-purple-900 shadow-lg' : 'text-white hover:bg-white/5'}`}
              >
                30D
              </button>
              <button
                onClick={() => setDateFilter('90')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${dateFilter === '90' ? 'bg-white text-purple-900 shadow-lg' : 'text-white hover:bg-white/5'}`}
              >
                90D
              </button>
            </div>

            <button
              onClick={() => handleExport('users')}
              className="group flex items-center gap-2 px-6 py-3 bg-white text-purple-900 rounded-2xl text-sm font-bold hover:bg-purple-50 transition-all shadow-lg active:scale-95"
            >
              <Download className="h-5 w-5 group-hover:bounce" />
              Intelligence Export
            </button>
          </div>
        </div>
      </div>

      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: 'Global Users',
            value: stats.totalUsers,
            growth: stats.growth.users,
            icon: Users,
            color: 'blue',
            description: 'Registered across all tenants'
          },
          {
            label: 'Active Entities',
            value: stats.totalSites,
            growth: stats.growth.sites,
            icon: Globe,
            color: 'purple',
            description: 'Sites currently published'
          },
          {
            label: 'Market Sentiment',
            value: churnRate !== null ? `${churnRate.toFixed(1)}%` : '...',
            growth: -2.3,
            icon: TrendingUp,
            color: 'rose',
            description: 'Churn rate (lower is better)',
            isNegative: true
          },
          {
            label: 'Gross Ecosystem Revenue',
            value: `$${stats.revenue.toLocaleString()}`,
            growth: stats.growth.revenue,
            icon: DollarSign,
            color: 'emerald',
            description: 'Total platform billings'
          },
        ].map((item, i) => (
          <div key={item.label} className="group relative bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-${item.color}-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>

            <div className="relative flex items-center justify-between mb-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-${item.color}-50 shadow-inner group-hover:scale-110 transition-transform`}>
                <item.icon className={`h-7 w-7 text-${item.color}-600`} />
              </div>
              <div className={`flex items-center gap-1 text-sm font-bold ${item.isNegative ? (item.growth > 0 ? 'text-rose-600' : 'text-emerald-600') : (item.growth >= 0 ? 'text-emerald-600' : 'text-rose-600')}`}>
                {item.growth >= 0 ? '+' : ''}{item.growth}%
                <TrendingUp className={`h-4 w-4 ${item.growth < 0 ? 'rotate-180' : ''}`} />
              </div>
            </div>

            <div className="relative">
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">{item.label}</p>
              <p className="mt-1 text-4xl font-black text-gray-900 tracking-tighter">{item.value}</p>
              <p className="mt-2 text-xs text-gray-400 font-medium">{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Advanced Insights Section */}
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
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSites" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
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
                  animationDuration={2000}
                />
                <Line
                  type="monotone"
                  dataKey="sites"
                  stroke="#3b82f6"
                  strokeWidth={4}
                  dot={{ r: 0 }}
                  activeDot={{ r: 8, stroke: '#fff', strokeWidth: 4 }}
                  animationDuration={2000}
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
                  animationDuration={2000}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity Log */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Activity className="h-5 w-5 text-purple-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Ecosystem Events</h2>
            </div>
            <Link href="/dashboard/audit-logs" className="text-sm font-bold text-purple-600 hover:text-purple-700 transition-colors uppercase tracking-widest">
              Full Spectrum →
            </Link>
          </div>

          <div className="p-4">
            <div className="space-y-1">
              {activities.length > 0 ? (
                activities.slice(0, 8).map((item: Activity, idx: number) => (
                  <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-all group">
                    <div className="relative">
                      <div className={`w-12 h-12 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white font-bold text-xs bg-gradient-to-br from-purple-500 to-indigo-600`}>
                        {item.user.charAt(0).toUpperCase()}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                        <Activity className="h-3 w-3 text-white" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold text-gray-900 truncate">{item.user}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <p className="text-sm text-gray-500 truncate group-hover:text-gray-900 transition-colors">
                        {renderActivityAction(item)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20">
                  <Activity className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-400 font-medium">No system events captured yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Command Interface */}
        <div className="space-y-8">
          <div className="bg-gradient-to-br from-purple-800 to-blue-900 rounded-[2.5rem] p-8 text-white shadow-2xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>

            <h2 className="text-2xl font-black mb-6 relative">Protocol Hub</h2>
            <div className="space-y-4 relative">
              <Link href="/dashboard/users" className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10 backdrop-blur-xl group/btn">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold">Users</p>
                    <p className="text-xs text-white/60">Entity management</p>
                  </div>
                </div>
                <TrendingUp className="h-4 w-4 opacity-0 group-hover/btn:opacity-100 transition-all translate-x-2 group-hover/btn:translate-x-0" />
              </Link>

              <Link href="/dashboard/templates" className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10 backdrop-blur-xl group/btn">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Building className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold">Architect</p>
                    <p className="text-xs text-white/60">Template factory</p>
                  </div>
                </div>
                <TrendingUp className="h-4 w-4 opacity-0 group-hover/btn:opacity-100 transition-all translate-x-2 group-hover/btn:translate-x-0" />
              </Link>

              <Link href="/dashboard/settings" className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10 backdrop-blur-xl group/btn">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold">System</p>
                    <p className="text-xs text-white/60">Kernel config</p>
                  </div>
                </div>
                <TrendingUp className="h-4 w-4 opacity-0 group-hover/btn:opacity-100 transition-all translate-x-2 group-hover/btn:translate-x-0" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-emerald-50 rounded-lg">
                <Server className="h-5 w-5 text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Health Core</h2>
            </div>

            <div className="space-y-6">
              {[
                { name: 'API Services', status: health?.api, icon: Activity },
                { name: 'Data Nodes', status: health?.database, icon: Calendar },
                { name: 'Object Storage', status: health?.storage, icon: Globe },
              ].map((sys) => (
                <div key={sys.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <sys.icon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-bold text-gray-600">{sys.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${sys.status === 'operational' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {sys.status || 'OFFLINE'}
                    </span>
                    <div className={`w-2 h-2 rounded-full ${sys.status === 'operational' ? 'bg-emerald-500' : 'bg-rose-500'} ${sys.status === 'operational' ? 'animate-pulse' : ''}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
