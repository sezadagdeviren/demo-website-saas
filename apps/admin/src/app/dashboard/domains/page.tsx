'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Globe, CheckCircle, XCircle, Clock, Shield, Trash2, Plus, RefreshCw } from 'lucide-react';

interface Domain {
    id: string;
    domain: string;
    isPrimary: boolean;
    status: 'PENDING' | 'ACTIVE' | 'FAILED' | 'SUSPENDED';
    sslEnabled: boolean;
    dnsVerified: boolean;
    createdAt: string;
    verifiedAt?: string;
    site: {
        id: string;
        name: string;
        slug: string;
        user: {
            id: string;
            name: string;
            companyName?: string;
        };
    };
}

interface PaginationData {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

export default function DomainsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [domains, setDomains] = useState<Domain[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [showAddModal, setShowAddModal] = useState(false);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchDomains(currentPage, statusFilter);
    }, [currentPage, statusFilter, router]);

    const fetchDomains = async (page: number, status?: string) => {
        try {
            setLoading(true);
            const response = await adminApi.getDomains(page, 20, status);

            if (response.data.status === 'success') {
                setDomains(response.data.data.domains);
                setPagination(response.data.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching domains:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyDomain = async (domainId: string, domainName: string) => {
        try {
            const response = await adminApi.verifyDomain(domainId);

            if (response.data.data.verified) {
                alert(`✅ ${domainName} verified successfully!`);
                fetchDomains(currentPage, statusFilter);
            } else {
                alert(`❌ ${response.data.data.message}`);
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to verify domain');
        }
    };

    const handleSetupSSL = async (domainId: string, domainName: string) => {
        if (!confirm(`Setup SSL for ${domainName}?`)) {
            return;
        }

        try {
            await adminApi.setupSSL(domainId);
            alert('SSL setup initiated successfully!');
            fetchDomains(currentPage, statusFilter);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to setup SSL');
        }
    };

    const handleDelete = async (domainId: string, domainName: string) => {
        if (!confirm(`Are you sure you want to delete \"${domainName}\"?`)) {
            return;
        }

        try {
            await adminApi.deleteDomain(domainId);
            alert('Domain deleted successfully');
            fetchDomains(currentPage, statusFilter);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to delete domain');
        }
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            ACTIVE: 'bg-green-100 text-green-700',
            PENDING: 'bg-yellow-100 text-yellow-700',
            FAILED: 'bg-red-100 text-red-700',
            SUSPENDED: 'bg-gray-100 text-gray-700',
        };
        return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-700';
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return <CheckCircle className="h-5 w-5 text-green-600" />;
            case 'PENDING':
                return <Clock className="h-5 w-5 text-yellow-600" />;
            case 'FAILED':
                return <XCircle className="h-5 w-5 text-red-600" />;
            default:
                return <Clock className="h-5 w-5 text-gray-600" />;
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
                    <h1 className="text-3xl font-bold text-gray-900">Custom Domains</h1>
                    <p className="mt-2 text-gray-600">
                        Manage custom domains for all sites
                    </p>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-500">Total Domains</p>
                    <p className="text-2xl font-bold text-gray-900">{pagination?.totalCount || 0}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-4">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Filter by Status
                        </label>
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                            <option value="">All Statuses</option>
                            <option value="ACTIVE">Active</option>
                            <option value="PENDING">Pending</option>
                            <option value="FAILED">Failed</option>
                            <option value="SUSPENDED">Suspended</option>
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={() => fetchDomains(currentPage, statusFilter)}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Domains Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {domains.map((domain) => (
                    <div
                        key={domain.id}
                        className="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6 hover:shadow-md transition-all"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shrink-0">
                                    <Globe className="h-6 w-6 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 truncate">{domain.domain}</h3>
                                    <p className="text-sm text-gray-500 truncate">{domain.site.name}</p>
                                </div>
                            </div>
                            {getStatusIcon(domain.status)}
                        </div>

                        <div className="space-y-2 mb-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Status:</span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(domain.status)}`}>
                                    {domain.status}
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">DNS Verified:</span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${domain.dnsVerified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {domain.dnsVerified ? 'Yes' : 'No'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">SSL:</span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${domain.sslEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {domain.sslEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </div>

                            {domain.isPrimary && (
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">Primary:</span>
                                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                                        Primary Domain
                                    </span>
                                </div>
                            )}

                            <div className="pt-2 border-t border-gray-100">
                                <p className="text-xs text-gray-500">
                                    Owner: {domain.site.user.companyName || domain.site.user.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                    Created: {new Date(domain.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                            {!domain.dnsVerified && (
                                <button
                                    onClick={() => handleVerifyDomain(domain.id, domain.domain)}
                                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 text-sm rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                                >
                                    <CheckCircle className="h-4 w-4" />
                                    Verify DNS
                                </button>
                            )}

                            {domain.dnsVerified && !domain.sslEnabled && (
                                <button
                                    onClick={() => handleSetupSSL(domain.id, domain.domain)}
                                    className="flex-1 px-3 py-2 bg-green-50 text-green-600 text-sm rounded-lg hover:bg-green-100 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Shield className="h-4 w-4" />
                                    Setup SSL
                                </button>
                            )}

                            <button
                                onClick={() => handleDelete(domain.id, domain.domain)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete"
                            >
                                <Trash2 className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {domains.length === 0 && (
                <div className="text-center py-12">
                    <Globe className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No domains found</h3>
                    <p className="text-gray-500">Custom domains will appear here</p>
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
