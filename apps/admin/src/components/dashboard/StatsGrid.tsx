import { Users, Globe, TrendingUp, DollarSign } from 'lucide-react';

interface StatsGridProps {
    stats: {
        totalUsers: number;
        totalSites: number;
        revenue: number;
        growth: {
            users: number;
            sites: number;
            revenue: number;
        };
    };
    churnRate: number | null;
}

export function StatsGrid({ stats, churnRate }: StatsGridProps) {
    const items = [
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
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item) => (
                <div key={item.label} className="group relative bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-gray-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>

                    <div className="relative flex items-center justify-between mb-4">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform bg-${item.color}-50`}>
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
    );
}
