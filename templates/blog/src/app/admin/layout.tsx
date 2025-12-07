'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    FileText,
    FolderOpen,
    MessageSquare,
    Settings,
    AlertTriangle,
    PenTool
} from 'lucide-react';

interface AdminLayoutProps {
    children: ReactNode;
}

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Posts', href: '/admin/posts', icon: FileText },
    { name: 'Categories', href: '/admin/categories', icon: FolderOpen },
    { name: 'Comments', href: '/admin/comments', icon: MessageSquare },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Demo Mode Warning - Blog themed (purple) */}
            <div className="bg-purple-50 border-b-2 border-purple-400">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-purple-600" />
                        <p className="text-sm font-medium text-purple-800">
                            <strong>DEMO MODE:</strong> Bu bir demo blog admin panelidir. Yazılarınız kaydedilmeyecektir.
                            <Link href="/" className="ml-2 underline hover:text-purple-900">
                                Gerçek blog için satın alın
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex">
                {/* Sidebar - Blog themed */}
                <div className="w-64 bg-gradient-to-b from-purple-900 to-purple-800 min-h-screen">
                    <div className="flex flex-col h-full">
                        {/* Logo */}
                        <div className="flex items-center gap-2 justify-center h-16 bg-purple-950/50">
                            <PenTool className="h-6 w-6 text-purple-200" />
                            <Link href="/" className="text-white text-xl font-bold">
                                Blog Admin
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

                        {/* Quick Actions */}
                        <div className="p-4 border-t border-purple-700">
                            <Link
                                href="/admin/posts/new"
                                className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-colors mb-3"
                            >
                                <PenTool className="h-4 w-4" />
                                New Post
                            </Link>
                            <Link
                                href="/"
                                className="flex items-center gap-2 px-4 py-2 text-sm text-purple-300 hover:text-white transition-colors"
                            >
                                ← Back to Blog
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
