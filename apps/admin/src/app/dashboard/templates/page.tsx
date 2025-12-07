'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Eye, Star } from 'lucide-react';

interface Template {
    id: string;
    name: string;
    description: string;
    type: string;
    category: string;
    isActive: boolean;
    thumbnailUrl?: string;
}

export default function TemplatesPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [templates] = useState<Template[]>([
        {
            id: 'template_portfolio',
            name: 'Portfolio',
            description: 'Modern portfolio template for showcasing your work',
            type: 'PORTFOLIO',
            category: 'Personal',
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=500',
        },
        {
            id: 'template_blog',
            name: 'Blog',
            description: 'Clean and minimal blog template',
            type: 'BLOG',
            category: 'Content',
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=500',
        },
        {
            id: 'template_ecommerce',
            name: 'E-Commerce',
            description: 'Full-featured online store template',
            type: 'ECOMMERCE',
            category: 'Business',
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=500',
        },
        {
            id: 'template_landing',
            name: 'Landing Page',
            description: 'High-converting landing page template',
            type: 'LANDING',
            category: 'Marketing',
            isActive: true,
            thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500',
        },
    ]);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        setLoading(false);
    }, [router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Templates</h1>
                    <p className="mt-2 text-gray-600">
                        Manage available templates for the platform
                    </p>
                </div>
                <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                    Add New Template
                </button>
            </div>

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                    <div
                        key={template.id}
                        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                    >
                        {/* Thumbnail */}
                        <div className="relative h-48 bg-gray-200">
                            {template.thumbnailUrl ? (
                                <img
                                    src={template.thumbnailUrl}
                                    alt={template.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Package className="h-12 w-12 text-gray-400" />
                                </div>
                            )}
                            <div className="absolute top-3 right-3">
                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-medium ${template.isActive
                                            ? 'bg-green-500 text-white'
                                            : 'bg-gray-500 text-white'
                                        }`}
                                >
                                    {template.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h3 className="font-semibold text-lg text-gray-900">{template.name}</h3>
                                    <p className="text-sm text-gray-500">{template.category}</p>
                                </div>
                                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                            </div>

                            <p className="text-sm text-gray-600 mb-4">
                                {template.description}
                            </p>

                            <div className="flex items-center gap-2 mb-4">
                                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                                    {template.type}
                                </span>
                            </div>

                            <div className="flex gap-2">
                                <a
                                    href={`http://my-${template.type.toLowerCase()}.demosaas.local`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 px-3 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Eye className="h-4 w-4" />
                                    Preview
                                </a>
                                <button className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                                    Edit
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-500">Total Templates</p>
                    <p className="text-2xl font-bold text-gray-900">{templates.length}</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-500">Active</p>
                    <p className="text-2xl font-bold text-green-600">
                        {templates.filter(t => t.isActive).length}
                    </p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-500">Categories</p>
                    <p className="text-2xl font-bold text-gray-900">
                        {new Set(templates.map(t => t.category)).size}
                    </p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-500">Most Popular</p>
                    <p className="text-lg font-semibold text-purple-600">Portfolio</p>
                </div>
            </div>
        </div>
    );
}
