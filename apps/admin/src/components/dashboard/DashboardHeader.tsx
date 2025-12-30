import { Download } from 'lucide-react';

interface DashboardHeaderProps {
    dateFilter: string;
    setDateFilter: (filter: string) => void;
    onExport: (type: 'users' | 'sites' | 'payments') => void;
}

export function DashboardHeader({ dateFilter, setDateFilter, onExport }: DashboardHeaderProps) {
    return (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-blue-900 p-8 text-white shadow-2xl">
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                    <h1 className="text-4xl font-extrabold tracking-tight">Platform Command Center</h1>
                    <p className="text-purple-100 text-lg opacity-90 max-w-xl">
                        Hello Super Admin! Monitor, manage, and scale the entire SaaS ecosystem from one unified interface.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-1 shadow-inner">
                        <button
                            onClick={() => setDateFilter('7')}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${dateFilter === '7' ? 'bg-white text-purple-900 shadow-lg' : 'text-white hover:bg-white/5'}`}
                        >
                            7D
                        </button>
                        <button
                            onClick={() => setDateFilter('30')}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${dateFilter === '30' ? 'bg-white text-purple-900 shadow-lg' : 'text-white hover:bg-white/5'}`}
                        >
                            30D
                        </button>
                        <button
                            onClick={() => setDateFilter('90')}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${dateFilter === '90' ? 'bg-white text-purple-900 shadow-lg' : 'text-white hover:bg-white/5'}`}
                        >
                            90D
                        </button>
                    </div>

                    <button
                        onClick={() => onExport('users')}
                        className="group flex items-center gap-2 px-6 py-3 bg-white text-purple-900 rounded-2xl text-sm font-bold hover:bg-purple-50 transition-all shadow-lg active:scale-95"
                    >
                        <Download className="h-5 w-5 group-hover:bounce" />
                        Intelligence Export
                    </button>
                </div>
            </div>
        </div>
    );
}
