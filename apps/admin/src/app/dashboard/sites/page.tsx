'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Globe } from 'lucide-react';
import { SiteCard } from '@/components/sites/SiteCard';
import { SiteHeader } from '@/components/sites/SiteHeader';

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
    const [searchTerm, setSearchTerm] = useState('');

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
            fetchSites(currentPage);
        } catch (error) {
            alert('Failed to suspend site');
        }
    };

    const handleActivate = async (siteId: string, siteName: string) => {
        try {
            await adminApi.activateSite(siteId);
            fetchSites(currentPage);
        } catch (error) {
            alert('Failed to activate site');
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">Loading sites...</p>
            </div>
        );
    }

    const filteredSites = sites.filter(site =>
        site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.domains?.some(d => d.domain.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            <SiteHeader
                totalSites={pagination?.totalCount || 0}
                activeSites={sites.filter(s => s.status === 'ACTIVE').length}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
            />

            {/* Sites Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredSites.map((site) => (
                    <SiteCard
                        key={site.id}
                        site={site}
                        onActivate={handleActivate}
                        onSuspend={handleSuspend}
                        onDelete={handleDelete}
                        onCustomize={(id) => router.push(`/dashboard/sites/${id}/customize`)}
                        onAdvanced={(id) => router.push(`/dashboard/sites/${id}/advanced`)}
                    />
                ))}
            </div>

            {filteredSites.length === 0 && (
                <div className="text-center py-24 bg-white rounded-[3rem] border border-gray-100">
                    <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                        <Globe className="h-12 w-12 text-gray-200" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-2">No infrastructure found</h3>
                    <p className="text-gray-500 max-w-sm mx-auto font-medium">
                        Deployment pipeline is currently idle. Launch a new site to see it appear here.
                    </p>
                </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                    <p className="text-sm font-bold text-gray-500">
                        Page <span className="text-blue-600">{pagination.page}</span> / {pagination.totalPages}
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-6 py-2 text-sm font-black uppercase tracking-widest text-gray-600 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
                        >
                            Back
                        </button>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                            disabled={currentPage === pagination.totalPages}
                            className="px-6 py-2 text-sm font-black uppercase tracking-widest text-white bg-blue-600 rounded-2xl hover:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
