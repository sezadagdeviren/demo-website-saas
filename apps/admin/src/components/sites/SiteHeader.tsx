import { Globe, Search, Filter, Zap } from 'lucide-react';

interface SiteHeaderProps {
    totalSites: number;
    activeSites: number;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
}

export function SiteHeader({ totalSites, activeSites, searchTerm, setSearchTerm }: SiteHeaderProps) {
    return (
        <div className="relative overflow-hidden bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <Globe className="w-32 h-32" />
            </div>

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Sites</h1>
                    </div>
                    <p className="text-gray-500 font-medium">
                        Manage and monitor all hosted environments from a single command center.
                    </p>
                </div>

                <div className="flex gap-4">
                    <div className="bg-blue-50/50 px-6 py-4 rounded-2xl border border-blue-100/50">
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Total Assets</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-blue-900">{totalSites}</span>
                            <span className="text-xs text-blue-500 font-semibold underline decoration-2 underline-offset-4">Sites</span>
                        </div>
                    </div>
                    <div className="bg-green-50/50 px-6 py-4 rounded-2xl border border-green-100/50">
                        <p className="text-xs font-bold text-green-600 uppercase tracking-widest mb-1">Active Now</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-green-900">{activeSites}</span>
                            <Zap className="h-4 w-4 text-green-500 fill-green-500" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search by name, slug or domain..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-gray-700"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="px-6 py-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 font-semibold text-gray-700">
                    <Filter className="h-5 w-5" />
                    Filters
                </button>
            </div>
        </div>
    );
}
