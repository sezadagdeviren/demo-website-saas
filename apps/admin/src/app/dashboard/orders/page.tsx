'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { ShoppingCart, Calendar, User, Globe, Server, CreditCard, RefreshCw, Mail, Package } from 'lucide-react';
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
        id: string;
        fullName: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
        company: string | null;
    };
    products: {
        template: {
            id?: string;
            name: string;
            type: string;
            price: number;
        } | null;
        hosting: {
            id?: string;
            name: string;
            price: number;
            cpu?: string;
            ram?: string;
            disk?: string;
        } | null;
        domain: {
            name: string;
            type: 'CUSTOM_DOMAIN' | 'SUBDOMAIN';
            status: string;
            isNewRegistration?: boolean;
        } | null;
    };
    pricing: {
        templatePrice: number;
        hostingPrice: number;
        subtotal: number;
        taxRate: string;
        taxAmount: number;
        total: number;
        paidAmount: number;
    };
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
                    <h1 className="text-3xl font-bold text-gray-900 font-serif">Order Intelligence</h1>
                    <p className="mt-2 text-gray-600">
                        Granular view of platform transactions and entity attribution
                    </p>
                </div>
                <div className="bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Global Ledger</p>
                    <p className="text-3xl font-black text-purple-600">{pagination?.totalCount || 0}</p>
                </div>
            </div>

            {/* Refresh Button */}
            <div className="flex justify-end">
                <button
                    onClick={() => fetchOrders(currentPage)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center gap-2 text-sm font-bold text-gray-700 shadow-sm active:scale-95"
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Sync Ledger
                </button>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-[2rem] shadow-xl shadow-purple-500/5 border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50 border-b border-gray-100 text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                            <tr>
                                <th className="px-6 py-4 text-left">Customer</th>
                                <th className="px-6 py-4 text-left">Template</th>
                                <th className="px-6 py-4 text-left">Domain Details</th>
                                <th className="px-6 py-4 text-left">Hosting Config</th>
                                <th className="px-6 py-4 text-left">Financials</th>
                                <th className="px-6 py-4 text-left">Status</th>
                                <th className="px-6 py-4 text-left">Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-purple-50/30 transition-colors">
                                    {/* Customer */}
                                    <td className="px-6 py-5">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg border-2 border-white">
                                                <span className="text-white font-black text-xs uppercase">{(order.user?.fullName || 'U').charAt(0)}</span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-black text-gray-900">{order.user?.fullName}</div>
                                                <div className="text-[10px] text-gray-400 font-mono mt-0.5 select-all">ID: {order.user?.id}</div>
                                                <div className="text-xs text-purple-500 mt-1 flex items-center gap-1">
                                                    <Mail className="h-3 w-3" />
                                                    {order.user?.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Template */}
                                    <td className="px-6 py-5">
                                        {order.products?.template ? (
                                            <div className="space-y-1">
                                                <div className="text-sm font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                                                    {order.products.template.name}
                                                </div>
                                                <div className="text-[9px] font-black text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full inline-block uppercase mt-1">
                                                    {order.products.template.type}
                                                </div>
                                                {order.products.template.id && (
                                                    <div className="text-[9px] font-mono text-gray-300 mt-1 select-all">
                                                        UID: {order.products.template.id}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400 font-medium italic">Custom Service</span>
                                        )}
                                    </td>

                                    {/* Domain */}
                                    <td className="px-6 py-5">
                                        {order.products?.domain ? (
                                            <div className="space-y-1.5">
                                                <div className="text-xs font-black text-gray-900 flex items-center gap-1.5 group/domain">
                                                    <Globe className="h-3.5 w-3.5 text-blue-500" />
                                                    <span className="underline decoration-blue-200 decoration-2 underline-offset-4">{order.products.domain.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${order.products.domain.type === 'CUSTOM_DOMAIN' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-gray-50 text-gray-500'}`}>
                                                        {order.products.domain.type.replace('_', ' ')}
                                                    </span>
                                                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${order.products.domain.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-yellow-50 text-yellow-600'}`}>
                                                        {order.products.domain.status}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-300 font-medium">None</span>
                                        )}
                                    </td>

                                    {/* Hosting */}
                                    <td className="px-6 py-5">
                                        {order.products?.hosting ? (
                                            <div className="space-y-1.5">
                                                <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                                                    <Server className="h-3.5 w-3.5 text-emerald-500" />
                                                    {order.products.hosting.name}
                                                </div>
                                                <div className="grid grid-cols-3 gap-1">
                                                    <div className="bg-gray-50 p-1 rounded flex flex-col items-center">
                                                        <span className="text-[7px] font-black text-gray-400 uppercase">CPU</span>
                                                        <span className="text-[9px] font-bold text-gray-700">{order.products.hosting.cpu || '1C'}</span>
                                                    </div>
                                                    <div className="bg-gray-50 p-1 rounded flex flex-col items-center">
                                                        <span className="text-[7px] font-black text-gray-400 uppercase">RAM</span>
                                                        <span className="text-[9px] font-bold text-gray-700">{order.products.hosting.ram || '1G'}</span>
                                                    </div>
                                                    <div className="bg-gray-50 p-1 rounded flex flex-col items-center">
                                                        <span className="text-[7px] font-black text-gray-400 uppercase">DISK</span>
                                                        <span className="text-[9px] font-bold text-gray-700">{order.products.hosting.disk || '10G'}</span>
                                                    </div>
                                                </div>
                                                {order.products.hosting.id && (
                                                    <div className="text-[8px] font-mono text-gray-300 select-all">
                                                        ID: {order.products.hosting.id}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-300 font-medium">Standard</span>
                                        )}
                                    </td>

                                    {/* Financials */}
                                    <td className="px-6 py-5">
                                        <div className="text-base font-black text-gray-900 tracking-tighter">
                                            {new Intl.NumberFormat('en-US', {
                                                style: 'currency',
                                                currency: order.currency === 'TL' ? 'TRY' : (order.currency || 'TRY')
                                            }).format(order.amount)}
                                        </div>
                                        <div className="text-[9px] font-black text-gray-400 uppercase flex items-center gap-1 mt-1">
                                            <CreditCard className="h-3 w-3" />
                                            {order.provider} • {order.method || 'VISA'}
                                        </div>
                                        {order.pricing && (
                                            <div className="mt-2 text-[9px] space-y-0.5 border-t border-dashed pt-1">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">NET</span>
                                                    <span className="font-bold text-gray-600">{order.pricing.subtotal.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-emerald-500">TAX (20%)</span>
                                                    <span className="font-bold text-emerald-600">+{order.pricing.taxAmount.toFixed(2)}</span>
                                                </div>
                                            </div>
                                        )}
                                    </td>

                                    {/* Status */}
                                    <td className="px-6 py-5">
                                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-sm border ${getStatusBadge(order.status)} border-current/10`}>
                                            {order.status}
                                        </span>
                                    </td>

                                    {/* Chronology */}
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-gray-900">{new Date(order.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                            <span className="text-[10px] font-black text-gray-400 uppercase mt-0.5">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                    <div className="bg-gray-50/50 px-8 py-6 flex items-center justify-between border-t border-gray-100">
                        <div className="text-sm font-bold text-gray-500 uppercase tracking-widest">
                            Transaction Ledger <span className="text-purple-600 font-black">{pagination.page}</span> OF <span className="text-gray-900">{pagination.totalPages}</span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 text-xs font-black uppercase tracking-widest text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm active:scale-95"
                            >
                                Prev
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                                disabled={currentPage === pagination.totalPages}
                                className="px-4 py-2 text-xs font-black uppercase tracking-widest text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm active:scale-95"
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
