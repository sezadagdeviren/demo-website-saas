'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Star, Settings, AlertTriangle } from 'lucide-react';

interface AdminLayoutProps {
    children: ReactNode;
}

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Leads', href: '/admin/leads', icon: Users },
    { name: 'Testimonials', href: '/admin/testimonials', icon: Star },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-yellow-50 border-b-2 border-yellow-400">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-yellow-600" />
                        <p className="text-sm font-medium text-yellow-800">
                            <strong>DEMO MODE:</strong> Bu bir demo admin panelidir. Değişiklikler kaydedilmeyecektir.
                            <Link href="/" className="ml-2 underline hover:text-yellow-900">
                                Gerçek site için satın alın
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex">
                <div className="w-64 bg-gray-900 min-h-screen">
                    <div className="flex flex-col h-full">
                        <div className="flex items-center justify-center h-16 bg-gray-800">
                            <Link href="/" className="text-white text-xl font-bold">
                                Landing Admin
                            </Link>
                        </div>

                        <nav className="flex-1 px-4 py-6 space-y-2">
                            {navigation.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                      ${isActive ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}
                    `}
                                    >
                                        <item.icon className="h-5 w-5" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="p-4 border-t border-gray-700">
                            <Link href="/" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                                ← Siteye Dön
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="flex-1">
                    <main className="p-8">{children}</main>
                </div>
            </div>
        </div>
    );
}
