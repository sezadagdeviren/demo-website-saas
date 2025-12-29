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
    Server,
    Menu,
    X,
    Bell,
    User,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

interface AdminLayoutProps {
    children: ReactNode;
}

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Users', href: '/dashboard/users', icon: Users },
    { name: 'Sites', href: '/dashboard/sites', icon: Globe },
    { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCart },
    { name: 'Hosting Plans', href: '/dashboard/hostings', icon: Server },
    { name: 'Templates', href: '/dashboard/templates', icon: Package },
    { name: 'Logs', href: '/dashboard/audit-logs', icon: Activity },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function AdminDashboardLayout({ children }: AdminLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [adminEmail, setAdminEmail] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const auth = sessionStorage.getItem('adminAuth');
        const email = sessionStorage.getItem('adminEmail');

        if (!auth) {
            router.push('/login');
        } else {
            setAdminEmail(email || '');
        }

        // Auto collapse on small screens
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
            } else {
                setIsSidebarOpen(true);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, [router]);

    const handleLogout = () => {
        sessionStorage.removeItem('adminAuth');
        sessionStorage.removeItem('adminEmail');
        router.push('/login');
    };

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    return (
        <div className="min-h-screen bg-[#F8F9FB] text-slate-900 font-sans antialiased">
            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar (Mobile Slide-over & Desktop Push) */}
            <aside
                className={`
                    fixed top-0 left-0 z-50 h-screen transition-all duration-300 border-r border-slate-200 bg-white
                    ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'}
                    ${isSidebarOpen ? 'lg:w-72' : 'lg:w-20'}
                `}
            >
                <div className="flex flex-col h-full bg-white">
                    {/* Brand / Logo */}
                    <div className="flex items-center h-20 px-6 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-purple-200">
                                <Shield className="h-5 w-5 text-white" />
                            </div>
                            {(isSidebarOpen || isMobileMenuOpen) && (
                                <div className="flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-2 duration-300">
                                    <span className="font-extrabold text-slate-800 tracking-tight leading-none text-lg">HYPERION</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Control Shell</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Nav Items */}
                    <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto overflow-x-hidden">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    title={!isSidebarOpen && !isMobileMenuOpen ? item.name : ''}
                                    className={`
                                        group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all
                                        ${isActive
                                            ? 'bg-purple-50 text-purple-700'
                                            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                        }
                                        ${!isSidebarOpen && !isMobileMenuOpen ? 'justify-center' : ''}
                                    `}
                                >
                                    <item.icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-purple-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                    {(isSidebarOpen || isMobileMenuOpen) && (
                                        <span className="truncate animate-in fade-in slide-in-from-left-1 duration-300">
                                            {item.name}
                                        </span>
                                    )}
                                    {isActive && (isSidebarOpen || isMobileMenuOpen) && (
                                        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-600 shadow-[0_0_8px_rgba(147,51,234,0.5)]" />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Logout Footer */}
                    <div className="p-4 border-t border-slate-100">
                        <button
                            onClick={handleLogout}
                            className={`
                                flex w-full items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all font-semibold
                                ${!isSidebarOpen && !isMobileMenuOpen ? 'justify-center px-0' : ''}
                            `}
                        >
                            <LogOut className="h-5 w-5 shrink-0" />
                            {(isSidebarOpen || isMobileMenuOpen) && <span className="text-sm">Logout</span>}
                        </button>
                    </div>
                </div>

                {/* Desktop Collapse Toggle */}
                <button
                    onClick={toggleSidebar}
                    className="hidden lg:flex absolute -right-3 top-24 w-6 h-6 bg-white border border-slate-200 rounded-full items-center justify-center hover:bg-slate-50 shadow-sm text-slate-400 hover:text-purple-600 z-10 transition-all"
                >
                    {isSidebarOpen ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>
            </aside>

            {/* Main Content Area */}
            <div className={`transition-all duration-300 ${isSidebarOpen ? 'lg:pl-72' : 'lg:pl-20'}`}>
                {/* Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 lg:px-10 sticky top-0 z-40">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleMobileMenu}
                            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-all"
                        >
                            <Menu className="h-6 w-6" />
                        </button>

                        <div className="hidden sm:flex flex-col">
                            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest leading-none">
                                {navigation.find(n => n.href === pathname)?.name || 'Admin'}
                            </h2>
                            <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">Cloud Infrastructure v4.2.0</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-6">
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full animate-in fade-in duration-700">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Real-time Online</span>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-4 pl-4 sm:pl-6 border-l border-slate-200">
                            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors relative">
                                <Bell className="h-5 w-5" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-purple-600 rounded-full border-2 border-white" />
                            </button>

                            <div className="flex items-center gap-3">
                                <div className="hidden sm:flex flex-col items-end">
                                    <span className="text-xs font-bold text-slate-800 leading-tight">Master Admin</span>
                                    <span className="text-[10px] text-slate-400 font-bold">{adminEmail.split('@')[0]}</span>
                                </div>
                                <div className="w-10 h-10 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden">
                                    <User className="h-6 w-6 text-slate-400" />
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="p-6 lg:p-10 min-h-[calc(100vh-80px)]">
                    <div className="max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
