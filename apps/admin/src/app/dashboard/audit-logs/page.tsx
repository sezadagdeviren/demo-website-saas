'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Activity, Search, Calendar, Filter, Terminal, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';

interface Log {
    id: string;
    organizationId: string;
    userId: string | null;
    action: string;
    resource: string;
    resourceId: string | null;
    metadata: any;
    createdAt: string;
}

interface PaginationData {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

export default function AuditLogsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [logs, setLogs] = useState<Log[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [filters, setFilters] = useState({
        action: '',
        resource: '',
        organizationId: ''
    });

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchLogs(currentPage);
    }, [currentPage, router, filters.action, filters.resource]);

    const fetchLogs = async (page: number) => {
        try {
            setLoading(true);
            const response = await adminApi.getLogs({
                page,
                limit: 50,
                ...filters
            });

            if (response.data.status === 'success') {
                setLogs(response.data.data.logs);
                setPagination(response.data.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const getActionColor = (action: string) => {
        if (action.includes('DELETE')) return 'text-red-600 bg-red-50';
        if (action.includes('CREATE')) return 'text-green-600 bg-green-50';
        if (action.includes('UPDATE') || action.includes('SETTINGS')) return 'text-blue-600 bg-blue-50';
        if (action.includes('SECURITY')) return 'text-orange-600 bg-orange-50';
        return 'text-gray-600 bg-gray-50';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
                    <p className="mt-2 text-gray-600">
                        Monitor all system activities and audit logs
                    </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200">
                    <Terminal className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">{pagination?.totalCount || 0} Total Events</span>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Filter by action..."
                        value={filters.action}
                        onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                        className="pl-10"
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Filter by resource..."
                        value={filters.resource}
                        onChange={(e) => setFilters({ ...filters, resource: e.target.value })}
                        className="pl-10"
                    />
                </div>
                <button
                    onClick={() => {
                        setFilters({ action: '', resource: '', organizationId: '' });
                        setCurrentPage(1);
                    }}
                    className="text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
                >
                    Clear All Filters
                </button>
            </div>

            {/* Logs Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resource</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User / Org</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={5} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-full"></div></td>
                                    </tr>
                                ))
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-50 transition-colors text-sm">
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                                            {format(new Date(log.createdAt), 'MMM dd, HH:mm:ss')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${getActionColor(log.action)}`}>
                                                {log.action.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {log.resource}
                                            {log.resourceId && (
                                                <span className="block text-xs text-gray-400">ID: {log.resourceId}</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-900 font-medium">{log.userId || 'System'}</div>
                                            <div className="text-xs text-gray-500">{log.organizationId}</div>
                                        </td>
                                        <td className="px-6 py-4 max-w-xs overflow-hidden text-ellipsis text-xs text-gray-500">
                                            {JSON.stringify(log.metadata)}
                                        </td>
                                    </tr>
                                ))
                            )}
                            {!loading && logs.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        <Activity className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="text-lg font-medium">No logs found</p>
                                        <p className="text-sm">Try adjusting your filters or check back later.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                    <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
                        <div className="text-sm text-gray-700">
                            Showing page <span className="font-semibold">{pagination.page}</span> of <span className="font-semibold">{pagination.totalPages}</span>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                            >
                                <ChevronLeft className="h-4 w-4 mr-1" />
                                Previous
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                                disabled={currentPage === pagination.totalPages}
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                            >
                                Next
                                <ChevronRight className="h-4 w-4 ml-1" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
