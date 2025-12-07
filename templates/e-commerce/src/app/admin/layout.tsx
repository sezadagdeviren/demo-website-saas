'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Settings,
    AlertTriangle,
    Store
} from 'lucide-react';

interface AdminLayoutProps {
    children: ReactNode;
}

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { name: 'Customers', href: '/admin/customers', icon: Users },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Demo Mode Warning - E-commerce themed (green/teal) */}
            <div className="bg-teal-50 border-b-2 border-teal-400">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-teal-600" />
                        <p className="text-sm font-medium text-teal-800">
                            <strong>DEMO MODE:</strong> Bu bir demo mağaza admin panelidir. Ürün ve sipariş değişiklikleri kaydedilmeyecektir.
                            <Link href="/" className="ml-2 underline hover:text-teal-900">
                                Gerçek mağaza için satın alın
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex">
                {/* Sidebar - E-commerce themed */}
                <div className="w-64 bg-gradient-to-b from-teal-900 to-teal-800 min-h-screen">
                    <div className="flex flex-col h-full">
                        {/* Logo */}
                        <div className="flex items-center gap-2 justify-center h-16 bg-teal-950/50">
                            <Store className="h-6 w-6 text-teal-200" />
                            <Link href="/" className="text-white text-xl font-bold">
                                Store Admin
                            </Link>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 px-4 py-6 space-y-2">
                            {navigation.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
                      ${isActive
                                                ? 'bg-teal-700 text-white shadow-lg'
                                                : 'text-teal-200 hover:bg-teal-800 hover:text-white'
                                            }
                    `}
                                    >
                                        <item.icon className="h-5 w-5" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Quick Actions */}
                        <div className="p-4 border-t border-teal-700">
                            <Link
                                href="/admin/products/new"
                                className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-500 transition-colors mb-3"
                            >
                                <Package className="h-4 w-4" />
                                Add Product
                            </Link>
                            <Link
                                href="/"
                                className="flex items-center gap-2 px-4 py-2 text-sm text-teal-300 hover:text-white transition-colors"
                            >
                                ← Back to Store
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1">
                    <main className="p-8">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
