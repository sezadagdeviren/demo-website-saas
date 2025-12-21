'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    Globe,
    Package,
    Settings,
    LogOut,
    Shield,
    ShoppingCart,
    Activity,
} from 'lucide-react';

interface AdminLayoutProps {
    children: ReactNode;
}

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Users', href: '/dashboard/users', icon: Users },
    { name: 'Sites', href: '/dashboard/sites', icon: Globe },
    { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCart },
    { name: 'Templates', href: '/dashboard/templates', icon: Package },
    { name: 'Logs', href: '/dashboard/audit-logs', icon: Activity },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function AdminDashboardLayout({ children }: AdminLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [adminEmail, setAdminEmail] = useState('');

    useEffect(() => {
        const auth = sessionStorage.getItem('adminAuth');
        const email = sessionStorage.getItem('adminEmail');

        if (!auth) {
            router.push('/login');
        } else {
            setAdminEmail(email || '');
        }
    }, [router]);

    const handleLogout = () => {
        sessionStorage.removeItem('adminAuth');
        sessionStorage.removeItem('adminEmail');
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="flex">
                {/* Sidebar */}
                <div className="w-64 bg-gradient-to-b from-purple-900 to-purple-800 min-h-screen shadow-2xl">
                    <div className="flex flex-col h-full">
                        {/* Logo */}
                        <div className="flex items-center gap-2 justify-center h-16 bg-purple-950/50 border-b border-purple-700">
                            <Shield className="h-7 w-7 text-purple-200" />
                            <span className="text-white text-xl font-bold">Admin Panel</span>
                        </div>

                        {/* Admin Info */}
                        <div className="px-4 py-4 bg-purple-950/30 border-b border-purple-700">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
                                    <Shield className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white truncate">Super Admin</p>
                                    <p className="text-xs text-purple-200 truncate">{adminEmail}</p>
                                </div>
                            </div>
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
                                                ? 'bg-purple-700 text-white shadow-lg'
                                                : 'text-purple-200 hover:bg-purple-800 hover:text-white'
                                            }
                    `}
                                    >
                                        <item.icon className="h-5 w-5" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Logout */}
                        <div className="p-4 border-t border-purple-700">
                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-3 px-4 py-3 text-purple-200 hover:bg-purple-800 hover:text-white rounded-lg transition-colors"
                            >
                                <LogOut className="h-5 w-5" />
                                <span className="text-sm font-medium">Logout</span>
                            </button>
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
