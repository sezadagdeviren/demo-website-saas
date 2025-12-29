'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Users as UsersIcon, Mail, Calendar, Building, Edit, Trash2, Ban, PlayCircle, XCircle, MapPin, Phone, ShieldCheck, Fingerprint, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    status: string;
    createdAt: string;
    companyName?: string;
    tcNo?: string;
    phone?: string;
    address?: string;
    city?: string;
    district?: string;
    zip?: string;
    isEmailVerified?: boolean;
}

interface PaginationData {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

export default function UsersPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState<User[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchUsers(currentPage);
    }, [currentPage, searchTerm, roleFilter, statusFilter, router]);

    const fetchUsers = async (page: number) => {
        try {
            setLoading(true);
            const filters: any = {};
            if (searchTerm) filters.search = searchTerm;
            if (roleFilter) filters.role = roleFilter;
            if (statusFilter) filters.status = statusFilter;

            const response = await adminApi.getUsers(page, 10, filters);

            if (response.data.status === 'success') {
                setUsers(response.data.data.users);
                setPagination(response.data.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setShowEditModal(true);
    };

    const handleDelete = async (userId: string, userName: string) => {
        if (!confirm(`Are you sure you want to delete ${userName}? This action cannot be undone.`)) {
            return;
        }

        try {
            await adminApi.deleteUser(userId);
            alert('User deleted successfully');
            fetchUsers(currentPage);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to delete user');
        }
    };

    const handleBan = async (userId: string, userName: string) => {
        if (!confirm(`Are you sure you want to ban ${userName}?`)) {
            return;
        }

        try {
            await adminApi.banUser(userId);
            alert('User banned successfully');
            fetchUsers(currentPage);
        } catch (error) {
            alert('Failed to ban user');
        }
    };

    const handleSuspend = async (userId: string, userName: string) => {
        if (!confirm(`Are you sure you want to suspend ${userName}?`)) {
            return;
        }

        try {
            await adminApi.suspendUser(userId);
            alert('User suspended successfully');
            fetchUsers(currentPage);
        } catch (error) {
            alert('Failed to suspend user');
        }
    };

    const handleActivate = async (userId: string, userName: string) => {
        try {
            await adminApi.activateUser(userId);
            alert('User activated successfully');
            fetchUsers(currentPage);
        } catch (error) {
            alert('Failed to activate user');
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const data = Object.fromEntries(formData.entries());

        try {
            await adminApi.createUser(data);
            alert('User created successfully');
            setShowCreateModal(false);
            fetchUsers(currentPage);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to create user');
        }
    };

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        const formData = new FormData(e.target as HTMLFormElement);
        const updates = Object.fromEntries(formData.entries());

        try {
            await adminApi.updateUser(editingUser.id, updates);
            alert('User updated successfully');
            setShowEditModal(false);
            fetchUsers(currentPage);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to update user');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50/50">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    <p className="text-sm font-bold text-purple-600 animate-pulse uppercase tracking-[0.2em]">Synchronizing Registry</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-serif">Identity Management</h1>
                    <p className="mt-2 text-gray-600">
                        Biometric validation and authorized access control across the ecosystem
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-end">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Peers</p>
                        <p className="text-3xl font-black text-purple-600 leading-none mt-1">{pagination?.totalCount || 0}</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-purple-200 active:scale-95 flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Provision Account
                    </button>
                </div>
            </div>

            {/* Search and Filters */}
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

            {/* Users Table */}
            <div className="bg-white rounded-[2rem] shadow-2xl shadow-purple-500/5 border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50 border-b border-gray-100">
                            <tr className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                                <th className="px-6 py-4 text-left">Identity Profile</th>
                                <th className="px-6 py-4 text-left">Contact & Node</th>
                                <th className="px-6 py-4 text-left">Verification (KYC)</th>
                                <th className="px-6 py-4 text-left">Security State</th>
                                <th className="px-6 py-4 text-left">Chronology</th>
                                <th className="px-6 py-4 text-right">Management</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-purple-50/30 transition-all group">
                                    {/* Identity Profile */}
                                    <td className="px-6 py-5">
                                        <div className="flex items-center">
                                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg border-2 border-white group-hover:scale-110 transition-transform">
                                                <span className="text-white font-black text-sm uppercase">{(user.name || 'U').charAt(0)}</span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-black text-gray-900 group-hover:text-purple-600 transition-colors">{user.name}</div>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    <Mail className="h-3 w-3 text-gray-400" />
                                                    <span className="text-xs text-gray-500 font-medium">{user.email}</span>
                                                </div>
                                                <div className="mt-1.5 flex items-center gap-2">
                                                    <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${user.role === 'SUPER_ADMIN' ? 'bg-red-50 text-red-600 border border-red-100' :
                                                        user.role === 'ADMIN' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                                                            'bg-gray-50 text-gray-500 border border-gray-200'
                                                        }`}>
                                                        {user.role}
                                                    </span>
                                                    <span className="text-[8px] font-mono text-gray-300 select-all">UID: {user.id}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Contact & Node */}
                                    <td className="px-6 py-5">
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                                                <Phone className="h-3.5 w-3.5 text-purple-400" />
                                                {user.phone || 'No direct dial'}
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase">
                                                <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                                                {user.city ? `${user.city}, ${user.district || 'Region'}` : 'Location unknown'}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Verification (KYC) */}
                                    <td className="px-6 py-5">
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2">
                                                <Fingerprint className="h-3.5 w-3.5 text-gray-400" />
                                                <span className="text-xs font-mono text-gray-600">{user.tcNo || 'Unvalidated'}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {user.isEmailVerified ? (
                                                    <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">
                                                        <ShieldCheck className="h-3 w-3" />
                                                        Verified Pulse
                                                    </div>
                                                ) : (
                                                    <div className="bg-amber-50 text-amber-600 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">
                                                        Pending Check
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Security State */}
                                    <td className="px-6 py-5">
                                        <span className={`px-3 py-1.5 text-[9px] rounded-xl font-black uppercase tracking-widest shadow-sm border ${user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                            user.status === 'SUSPENDED' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                                user.status === 'BANNED' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                                    'bg-gray-50 text-gray-700 border-gray-100'
                                            }`}>
                                            {user.status || 'ACTIVE'}
                                        </span>
                                    </td>

                                    {/* Chronology */}
                                    <td className="px-6 py-5 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                                                <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                                {new Date(user.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </div>
                                            <span className="text-[9px] font-black text-gray-400 uppercase mt-0.5 ml-5">Registered</span>
                                        </div>
                                    </td>

                                    {/* Management */}
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => handleEdit(user)}
                                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all active:scale-95"
                                                title="Modify Pulse"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>

                                            {user.status !== 'ACTIVE' && (
                                                <button
                                                    onClick={() => handleActivate(user.id, user.name)}
                                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all active:scale-95"
                                                    title="Restore Access"
                                                >
                                                    <PlayCircle className="h-4 w-4" />
                                                </button>
                                            )}

                                            {user.status === 'ACTIVE' && (
                                                <>
                                                    <button
                                                        onClick={() => handleSuspend(user.id, user.name)}
                                                        className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition-all active:scale-95"
                                                        title="Suspend Link"
                                                    >
                                                        <XCircle className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleBan(user.id, user.name)}
                                                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-95"
                                                        title="Terminate Presence"
                                                    >
                                                        <Ban className="h-4 w-4" />
                                                    </button>
                                                </>
                                            )}

                                            <button
                                                onClick={() => handleDelete(user.id, user.name)}
                                                className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-95"
                                                title="Purge Record"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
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
                            Provisioning Ledger <span className="text-purple-600 font-black">{pagination.page}</span> OF <span className="text-gray-900">{pagination.totalPages}</span>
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

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-purple-100">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                                <Plus className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Provision Identity</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Register new node in the ecosystem</p>
                            </div>
                        </div>

                        <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Full Legal Name</Label>
                                <Input name="name" required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Email Address</Label>
                                <Input name="email" type="email" required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Access Token (Password)</Label>
                                <Input name="password" type="password" required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" placeholder="••••••••" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Security Role</Label>
                                <select name="role" defaultValue="USER" className="w-full h-12 px-4 bg-gray-50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-purple-200 transition-all">
                                    <option value="USER">Standard Operator</option>
                                    <option value="ADMIN">Administrator</option>
                                    <option value="SUPER_ADMIN">System Oracle (Super)</option>
                                </select>
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Contact Number</Label>
                                <Input name="phone" className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" placeholder="+90 ..." />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">National ID / TC No</Label>
                                <Input name="tcNo" className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Primary Node (City)</Label>
                                <Input name="city" className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div className="md:col-span-2 flex gap-4 pt-6 mt-4">
                                <button type="submit" className="flex-1 h-14 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-purple-100 transition-all active:scale-95">
                                    Finalize Provisioning
                                </button>
                                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 h-14 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all">
                                    Abort
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && editingUser && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-indigo-100">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                                <Edit className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Modify Identity</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Adjusting parameters for {editingUser.name}</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Full Name</Label>
                                <Input name="name" defaultValue={editingUser.name} required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Email Endpoint</Label>
                                <Input name="email" type="email" defaultValue={editingUser.email} required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Security Role</Label>
                                <select name="role" defaultValue={editingUser.role} className="w-full h-12 px-4 bg-gray-50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-indigo-200 transition-all">
                                    <option value="USER">Standard Operator</option>
                                    <option value="ADMIN">Administrator</option>
                                    <option value="SUPER_ADMIN">System Oracle (Super)</option>
                                </select>
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Status Level</Label>
                                <select name="status" defaultValue={editingUser.status} className="w-full h-12 px-4 bg-gray-50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-indigo-200 transition-all">
                                    <option value="ACTIVE">Authorized (Active)</option>
                                    <option value="SUSPENDED">Restricted</option>
                                    <option value="BANNED">Terminated</option>
                                </select>
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Contact Number</Label>
                                <Input name="phone" defaultValue={editingUser.phone || ''} className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">National ID / TC No</Label>
                                <Input name="tcNo" defaultValue={editingUser.tcNo || ''} className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div className="md:col-span-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Geo-Location (City)</Label>
                                <Input name="city" defaultValue={editingUser.city || ''} className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div className="md:col-span-2 flex gap-4 pt-6 mt-4">
                                <button type="submit" className="flex-1 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-indigo-100 transition-all active:scale-95">
                                    Commit Changes
                                </button>
                                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 h-14 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
