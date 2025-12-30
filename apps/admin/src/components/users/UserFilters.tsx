import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface UserFiltersProps {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    roleFilter: string;
    setRoleFilter: (role: string) => void;
    statusFilter: string;
    setStatusFilter: (status: string) => void;
}

export function UserFilters({
    searchTerm,
    setSearchTerm,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter
}: UserFiltersProps) {
    return (
        <div className="bg-white rounded-[2rem] border border-gray-100 p-4 shadow-xl shadow-purple-500/5">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                    <Input
                        placeholder="Search identities..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-11 bg-gray-50/50 border-transparent focus:border-purple-200 focus:bg-white transition-all rounded-xl text-sm font-medium"
                    />
                </div>
                <div>
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="w-full h-11 px-4 bg-gray-50/50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white transition-all focus:ring-1 focus:ring-purple-200"
                    >
                        <option value="">All Security Roles</option>
                        <option value="SUPER_ADMIN">System Oracle (Super)</option>
                        <option value="ADMIN">Administrator</option>
                        <option value="USER">Standard Operator</option>
                    </select>
                </div>
                <div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full h-11 px-4 bg-gray-50/50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white transition-all focus:ring-1 focus:ring-purple-200"
                    >
                        <option value="">Status: Universal</option>
                        <option value="ACTIVE">Authorized (Active)</option>
                        <option value="SUSPENDED">Restricted</option>
                        <option value="BANNED">Terminated</option>
                    </select>
                </div>
                <div className="flex items-center justify-end px-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Filtered results synced in real-time</p>
                </div>
            </div>
        </div>
    );
}
