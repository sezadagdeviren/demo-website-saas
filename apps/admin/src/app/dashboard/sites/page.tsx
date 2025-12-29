'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Globe, Package, Calendar, Building, Trash2, XCircle, PlayCircle, ExternalLink, Edit, Settings, Mail } from 'lucide-react';

interface Site {
    id: string;
    name: string;
    slug: string;
    environment: 'DEMO' | 'PRODUCTION';
    status?: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
    createdAt: string;
    user: {
        name: string;
        email: string;
        companyName?: string;
    };
    template: {
        name: string;
        type: string;
    };
    domains?: Array<{
        domain: string;
        isPrimary: boolean;
        status: string;
    }>;
}

interface PaginationData {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

export default function SitesPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [sites, setSites] = useState<Site[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchSites(currentPage);
    }, [currentPage, router]);

    const fetchSites = async (page: number) => {
        try {
            setLoading(true);
            const response = await adminApi.getSites(page, 20);

            if (response.data.status === 'success') {
                setSites(response.data.data.sites);
                setPagination(response.data.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching sites:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (siteId: string, siteName: string) => {
        if (!confirm(`Are you sure you want to delete "${siteName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await adminApi.deleteSite(siteId);
            alert('Site deleted successfully');
            fetchSites(currentPage);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to delete site');
        }
    };

    const handleSuspend = async (siteId: string, siteName: string) => {
        if (!confirm(`Are you sure you want to suspend "${siteName}"?`)) {
            return;
        }

        try {
            await adminApi.suspendSite(siteId);
            alert('Site suspended successfully');
            fetchSites(currentPage);
        } catch (error) {
            alert('Failed to suspend site');
        }
    };

    const handleActivate = async (siteId: string, siteName: string) => {
        try {
            await adminApi.activateSite(siteId);
            alert('Site activated successfully');
            fetchSites(currentPage);
        } catch (error) {
            alert('Failed to activate site');
        }
    };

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
                    <h1 className="text-3xl font-bold text-gray-900">Sites</h1>
                    <p className="mt-2 text-gray-600">
                        All sites created on the platform
                    </p>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-500">Total Sites</p>
                    <p className="text-2xl font-bold text-gray-900">{pagination?.totalCount || 0}</p>
                </div>
            </div>

            {/* Sites Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sites.map((site) => (
                    <div
                        key={site.id}
                        className={`bg-white rounded-xl shadow-sm border-2 p-6 hover:shadow-md transition-all ${site.status === 'SUSPENDED' ? 'border-yellow-200 bg-yellow-50/30' :
                            site.status === 'DELETED' ? 'border-red-200 bg-red-50/30 opacity-60' :
                                'border-gray-200'
                            }`}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3 flex-1">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${site.status === 'ACTIVE' ? 'bg-gradient-to-br from-purple-500 to-blue-500' :
                                    site.status === 'SUSPENDED' ? 'bg-gradient-to-br from-yellow-500 to-orange-500' :
                                        'bg-gradient-to-br from-gray-400 to-gray-500'
                                    }`}>
                                    <Globe className="h-6 w-6 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 truncate">{site.name}</h3>
                                    <p className="text-sm text-gray-500 truncate">
                                        {site.domains && site.domains.length > 0
                                            ? site.domains[0].domain
                                            : `${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local'}`}
                                    </p>
                                </div>
                            </div>
                            <span
                                className={`px-2 py-1 rounded-full text-xs font-medium shrink-0 ${site.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                                    site.status === 'SUSPENDED' ? 'bg-yellow-100 text-yellow-700' :
                                        site.status === 'DELETED' ? 'bg-red-100 text-red-700' :
                                            'bg-gray-100 text-gray-700'
                                    }`}
                            >
                                {site.status || 'ACTIVE'}
                            </span>
                        </div>

                        <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm">
                                <Package className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-600">{site.template.name}</span>
                                <span className="px-2 py-0.5 bg-purple-100 text-purple-600 rounded text-xs">
                                    {site.template.type}
                                </span>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Building className="h-4 w-4 text-gray-400" />
                                <span className="truncate">{site.user?.companyName || site.user?.name || 'No Owner'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <span className="truncate">{site.user?.email || 'N/A'}</span>
                            </div>

                            <div className="flex items-center gap-2 text-sm">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-600">
                                    {new Date(site.createdAt).toLocaleDateString()}
                                </span>
                            </div>

                            <div className="flex items-center gap-2 text-sm">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${site.environment === 'PRODUCTION'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {site.environment}
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-2 pt-4 border-t border-gray-100">
                            {site.status !== 'DELETED' && (
                                <>
                                    <div className="flex items-center gap-2">
                                        <a
                                            href={`http://${site.domains && site.domains.length > 0
                                                ? site.domains[0].domain
                                                : `${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local'}`}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 px-3 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                            View Site
                                        </a>

                                        {site.status !== 'ACTIVE' ? (
                                            <button
                                                onClick={() => handleActivate(site.id, site.name)}
                                                className="px-3 py-2 text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-sm font-medium"
                                                title="Activate"
                                            >
                                                Activate
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleSuspend(site.id, site.name)}
                                                className="px-3 py-2 text-yellow-600 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors text-sm font-medium"
                                                title="Suspend"
                                            >
                                                Suspend
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => router.push(`/dashboard/sites/${site.id}/customize`)}
                                            className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 text-sm rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Edit className="h-4 w-4" />
                                            Customize
                                        </button>

                                        <button
                                            onClick={() => router.push(`/dashboard/sites/${site.id}/advanced`)}
                                            className="flex-1 px-3 py-2 bg-purple-50 text-purple-600 text-sm rounded-lg hover:bg-purple-100 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Settings className="h-4 w-4" />
                                            Advanced
                                        </button>

                                        <button
                                            onClick={() => handleDelete(site.id, site.name)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </>
                            )}

                            {site.status === 'DELETED' && (
                                <div className="w-full text-center text-sm text-gray-500 py-2">
                                    Deleted
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {sites.length === 0 && (
                <div className="text-center py-12">
                    <Globe className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No sites found</h3>
                    <p className="text-gray-500">Sites created by users will appear here</p>
                </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <div className="bg-white rounded-lg px-6 py-4 flex items-center justify-between border border-gray-200">
                    <div className="text-sm text-gray-700">
                        Showing page {pagination.page} of {pagination.totalPages}
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                            disabled={currentPage === pagination.totalPages}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
