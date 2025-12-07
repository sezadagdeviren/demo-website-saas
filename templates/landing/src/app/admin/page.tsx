'use client';

import { DemoLandingDataService, demoSiteSettings } from '@/lib/demoData';
import { Users, Star, TrendingUp, Eye } from 'lucide-react';

export default function AdminDashboard() {
    const features = DemoLandingDataService.getFeatures();
    const testimonials = DemoLandingDataService.getTestimonials();
    const leads = DemoLandingDataService.getLeads();

    const stats = [
        {
            name: 'Total Leads',
            value: leads.length,
            icon: Users,
            color: 'bg-blue-500',
        },
        {
            name: 'Testimonials',
            value: testimonials.length,
            icon: Star,
            color: 'bg-yellow-500',
        },
        {
            name: 'Features',
            value: features.length,
            icon: TrendingUp,
            color: 'bg-green-500',
        },
        {
            name: 'Page Views',
            value: '2,456',
            icon: Eye,
            color: 'bg-purple-500',
        },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="mt-2 text-gray-600">
                    Welcome to your landing page admin panel (Demo Mode)
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.name} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                                <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                            <div className={`${stat.color} p-3 rounded-lg`}>
                                <stat.icon className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Leads</h2>
                </div>
                <div className="p-6">
                    <div className="space-y-4">
                        {leads.map((lead) => (
                            <div key={lead.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-200">
                                <div>
                                    <p className="font-medium text-gray-900">{lead.name || 'Anonymous'}</p>
                                    <p className="text-sm text-gray-500">{lead.email}</p>
                                </div>
                                <span className="text-xs text-gray-400">
                                    {new Date(lead.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Site Settings</h2>
                </div>
                <div className="p-6">
                    <dl className="space-y-3">
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Site Name</dt>
                            <dd className="mt-1 text-sm text-gray-900">{demoSiteSettings.siteName}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Tagline</dt>
                            <dd className="mt-1 text-sm text-gray-900">{demoSiteSettings.tagline}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">CTA Text</dt>
                            <dd className="mt-1 text-sm text-gray-900">{demoSiteSettings.ctaText}</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}
