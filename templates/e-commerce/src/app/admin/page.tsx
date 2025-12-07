'use client';

import { DemoEcommerceDataService, demoStoreSettings } from '@/lib/demoData';
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
    const products = DemoEcommerceDataService.getProducts();
    const orders = DemoEcommerceDataService.getOrders();
    const customers = DemoEcommerceDataService.getCustomers();

    const activeProducts = products.filter(p => p.status === 'active').length;
    const outOfStock = products.filter(p => p.status === 'out-of-stock').length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = orders.filter(o => o.status === 'pending').length;

    const stats = [
        {
            name: 'Total Revenue',
            value: `$${totalRevenue.toFixed(2)}`,
            icon: DollarSign,
            color: 'bg-green-500',
            subtext: `${orders.length} orders`,
        },
        {
            name: 'Products',
            value: activeProducts,
            icon: Package,
            color: 'bg-blue-500',
            subtext: `${outOfStock} out of stock`,
            alert: outOfStock > 0,
        },
        {
            name: 'Orders',
            value: orders.length,
            icon: ShoppingCart,
            color: 'bg-purple-500',
            subtext: `${pendingOrders} pending`,
            alert: pendingOrders > 0,
        },
        {
            name: 'Customers',
            value: customers.length,
            icon: Users,
            color: 'bg-orange-500',
            subtext: 'Total registered',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Store Dashboard</h1>
                <p className="mt-2 text-gray-600">
                    Welcome to {demoStoreSettings.storeName} (Demo Mode)
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div
                        key={stat.name}
                        className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className={`${stat.color} p-3 rounded-lg`}>
                                <stat.icon className="h-6 w-6 text-white" />
                            </div>
                            {stat.alert ? (
                                <AlertCircle className="h-5 w-5 text-red-500" />
                            ) : (
                                <TrendingUp className="h-4 w-4 text-green-500" />
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                            <p className="mt-1 text-3xl font-bold text-gray-900">{stat.value}</p>
                            <p className="mt-1 text-xs text-gray-500">{stat.subtext}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
                        <a href="/admin/orders" className="text-sm text-teal-600 hover:text-teal-700">
                            View all →
                        </a>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {orders.slice(0, 5).map((order) => (
                                <div
                                    key={order.id}
                                    className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-teal-300 transition-colors"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium text-gray-900">{order.orderNumber}</p>
                                            <span
                                                className={`px-2 py-1 text-xs rounded ${order.status === 'delivered'
                                                        ? 'bg-green-100 text-green-700'
                                                        : order.status === 'shipped'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : order.status === 'processing'
                                                                ? 'bg-yellow-100 text-yellow-700'
                                                                : 'bg-gray-100 text-gray-700'
                                                    }`}
                                            >
                                                {order.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 mt-1">{order.customerName}</p>
                                        <p className="text-xs text-gray-400">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-bold text-gray-900">
                                            ${order.total.toFixed(2)}
                                        </p>
                                        <p className="text-xs text-gray-500">{order.items} items</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Low Stock Products */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900">Low Stock Alert</h2>
                        <a href="/admin/products" className="text-sm text-teal-600 hover:text-teal-700">
                            Manage →
                        </a>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {products
                                .filter(p => p.stock < 10 || p.status === 'out-of-stock')
                                .slice(0, 5)
                                .map((product) => (
                                    <div
                                        key={product.id}
                                        className="flex items-center gap-4 p-3 rounded-lg border border-gray-200"
                                    >
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="w-16 h-16 rounded-lg object-cover"
                                        />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{product.name}</p>
                                            <p className="text-sm text-gray-500">{product.sku}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span
                                                    className={`text-xs font-medium ${product.stock === 0
                                                            ? 'text-red-600'
                                                            : product.stock < 10
                                                                ? 'text-yellow-600'
                                                                : 'text-green-600'
                                                        }`}
                                                >
                                                    {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-gray-900">${product.price}</p>
                                            {product.salePrice && (
                                                <p className="text-xs text-green-600">
                                                    Sale: ${product.salePrice}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Customers */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Top Customers</h2>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {customers.map((customer) => (
                            <div
                                key={customer.id}
                                className="p-4 rounded-lg border-2 border-gray-200 hover:border-teal-400 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-900">{customer.name}</p>
                                        <p className="text-sm text-gray-500">{customer.email}</p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Member since {new Date(customer.joinedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-teal-600">
                                            ${customer.totalSpent.toFixed(0)}
                                        </p>
                                        <p className="text-xs text-gray-500">{customer.orders} orders</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
