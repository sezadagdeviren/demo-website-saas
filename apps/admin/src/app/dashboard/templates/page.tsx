'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Eye, Star, RefreshCw, AlertCircle } from 'lucide-react';
import { adminApi } from '@/lib/api-client';

interface Template {
    id: string;
    name: string;
    description: string;
    type: string;
    isActive: boolean;
    thumbnailUrl?: string;
    createdAt: string;
    updatedAt: string;
}

export default function TemplatesPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [error, setError] = useState<string | null>(null);

    const fetchTemplates = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await adminApi.getTemplates();
            if (response.data.success) {
                setTemplates(response.data.data);
            } else {
                setError('Templates could not be loaded');
            }
        } catch (err: any) {
            console.error('Error fetching templates:', err);
            setError(err.response?.data?.error || 'An error occurred while fetching templates');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchTemplates();
    }, [router, fetchTemplates]);

    const handleToggleStatus = async (templateId: string, currentStatus: boolean) => {
        try {
            const response = await adminApi.updateTemplate(templateId, { isActive: !currentStatus });
            if (response.data.success) {
                fetchTemplates();
            }
        } catch (err) {
            console.error('Error updating template status:', err);
            alert('Failed to update template status');
        }
    };

    if (loading && templates.length === 0) {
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
                <div className="flex gap-2">
                    <button
                        onClick={fetchTemplates}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                        title="Refresh"
                    >
                        <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                        Add New Template
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
                    <AlertCircle className="h-5 w-5" />
                    <p>{error}</p>
                </div>
            )}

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
                                <button
                                    onClick={() => handleToggleStatus(template.id, template.isActive)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${template.isActive
                                        ? 'bg-green-500 text-white hover:bg-green-600'
                                        : 'bg-gray-500 text-white hover:bg-gray-600'
                                        }`}
                                >
                                    {template.isActive ? 'Active' : 'Inactive'}
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h3 className="font-semibold text-lg text-gray-900">{template.name}</h3>
                                    <p className="text-sm text-gray-500">{template.type}</p>
                                </div>
                                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                            </div>

                            <p className="text-sm text-gray-600 mb-4 h-12 overflow-hidden line-clamp-2">
                                {template.description}
                            </p>

                            <div className="flex items-center gap-2 mb-4">
                                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                                    {template.type}
                                </span>
                                <span className="text-xs text-gray-400">
                                    Added: {new Date(template.createdAt).toLocaleDateString()}
                                </span>
                            </div>

                            <div className="flex gap-2">
                                <a
                                    href={`http://my-${template.type.toLowerCase()}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local'}`}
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

            {templates.length === 0 && !loading && (
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
                    <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No templates found</h3>
                    <p className="text-gray-500">Start by adding a new template to the platform.</p>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                    <p className="text-sm text-gray-500">Total Templates</p>
                    <p className="text-2xl font-bold text-gray-900">{templates.length}</p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                    <p className="text-sm text-gray-500">Active</p>
                    <p className="text-2xl font-bold text-green-600">
                        {templates.filter(t => t.isActive).length}
                    </p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                    <p className="text-sm text-gray-500">Inactive</p>
                    <p className="text-2xl font-bold text-gray-400">
                        {templates.filter(t => !t.isActive).length}
                    </p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                    <p className="text-sm text-gray-500">Latest Update</p>
                    <p className="text-lg font-semibold text-purple-600">
                        {templates.length > 0
                            ? new Date(Math.max(...templates.map(t => new Date(t.updatedAt).getTime()))).toLocaleDateString()
                            : 'N/A'}
                    </p>
                </div>
            </div>
        </div>
    );
}
