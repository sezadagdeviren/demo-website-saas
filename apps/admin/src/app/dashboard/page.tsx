'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@demo-saas/ui';
import {
  UsersIcon,
  GlobeAltIcon,
  CreditCardIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

const stats = [
  { name: 'Total Tenants', value: '145', icon: UsersIcon, change: '+12%', changeType: 'positive' },
  { name: 'Active Sites', value: '312', icon: GlobeAltIcon, change: '+18%', changeType: 'positive' },
  { name: 'Monthly Revenue', value: '$24,320', icon: CreditCardIcon, change: '+5.4%', changeType: 'positive' },
  { name: 'Support Tickets', value: '8', icon: ExclamationCircleIcon, change: '-23%', changeType: 'positive' },
];

const tenantData = [
  { month: 'Jan', count: 40 },
  { month: 'Feb', count: 55 },
  { month: 'Mar', count: 65 },
  { month: 'Apr', count: 78 },
  { month: 'May', count: 90 },
  { month: 'Jun', count: 105 },
  { month: 'Jul', count: 120 },
  { month: 'Aug', count: 130 },
  { month: 'Sep', count: 145 },
];

const revenueData = [
  { month: 'Jan', revenue: 12000 },
  { month: 'Feb', revenue: 14500 },
  { month: 'Mar', revenue: 16800 },
  { month: 'Apr', revenue: 18200 },
  { month: 'May', revenue: 19500 },
  { month: 'Jun', revenue: 21000 },
  { month: 'Jul', revenue: 22500 },
  { month: 'Aug', revenue: 23800 },
  { month: 'Sep', revenue: 24320 },
];

const templateUsageData = [
  { name: 'E-commerce', value: 120 },
  { name: 'Portfolio', value: 85 },
  { name: 'Blog', value: 65 },
  { name: 'Landing', value: 42 },
];

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Dashboard</h1>
      
      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
              <stat.icon className="h-5 w-5 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={`text-xs ${
                stat.changeType === 'positive' ? 'text-green-500' : 'text-red-500'
              }`}>
                {stat.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Tenant Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={tenantData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Template Usage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={templateUsageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
