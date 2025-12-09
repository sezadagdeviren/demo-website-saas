'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { ShoppingCart, Calendar, User, Globe, Server, CreditCard, RefreshCw } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface Order {
    id: string;
    amount: number;
    currency: string;
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'CANCELED';
    method: string;
    provider: string;
    createdAt: string;
    invoiceNumber: string | null;
    user: {
        name: string | null;
        email: string;
        id: string;
    } | null;
    site: {
        name: string;
        slug: string;
        domain: string | null;
        template: string;
        hosting: string;
        environment: string;
    } | null;
    subscription: {
        plan: string;
        period: string;
    } | null;
}

interface PaginationData {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

export default function OrdersPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchOrders(currentPage);
    }, [currentPage, router]);

    const fetchOrders = async (page: number) => {
        try {
            setLoading(true);
            const response = await adminApi.getOrders(page, 20);

            if (response.data.status === 'success') {
                setOrders(response.data.data.orders);
                setPagination(response.data.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            COMPLETED: 'bg-green-100 text-green-700',
            PENDING: 'bg-yellow-100 text-yellow-700',
            FAILED: 'bg-red-100 text-red-700',
            REFUNDED: 'bg-purple-100 text-purple-700',
            CANCELED: 'bg-gray-100 text-gray-700',
        };
        return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-700';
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
                    <h1 className="text-3xl font-bold text-gray-900">Orders & Purchases</h1>
                    <p className="mt-2 text-gray-600">
                        View real-time purchasing history and details
                    </p>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-500">Total Sales</p>
                    <p className="text-2xl font-bold text-gray-900">{pagination?.totalCount || 0}</p>
                </div>
            </div>

            {/* Refresh Button */}
            <div className="flex justify-end">
                <button
                    onClick={() => fetchOrders(currentPage)}
                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm font-medium text-gray-700"
                >
                    <RefreshCw className="h-4 w-4" />
                    Refresh Data
                </button>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Customer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Product / Site
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Hosting & Domain
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Amount
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                                                <User className="h-4 w-4 text-blue-600" />
                                            </div>
                                            <div className="ml-3">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {order.user?.name || 'Unknown User'}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {order.user?.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {order.site ? (
                                            <div className="space-y-1">
                                                <div className="text-sm font-medium text-gray-900 flex items-center gap-1">
                                                    <Globe className="h-3 w-3 text-gray-400" />
                                                    {order.site.name}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    Template: {order.site.template}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-400">No Site</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            <div className="text-sm text-gray-900 flex items-center gap-1">
                                                <Server className="h-3 w-3 text-gray-400" />
                                                {order.site?.hosting || 'Standard'}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {order.site?.domain || 'Subdomain only'}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: order.currency === 'TL' ? 'TRY' : order.currency }).format(order.amount)}
                                        </div>
                                        <div className="text-xs text-gray-500 flex items-center gap-1">
                                            <CreditCard className="h-3 w-3" />
                                            {order.provider}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <Calendar className="h-4 w-4" />
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-0.5">
                                            {new Date(order.createdAt).toLocaleTimeString()}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="text-lg font-medium">No orders found</p>
                                        <p className="text-sm">Purchases will appear here automatically.</p>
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
        </div>
    );
}
