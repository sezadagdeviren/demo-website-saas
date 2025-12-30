'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Plus } from 'lucide-react';
import { UserTable } from '@/components/users/UserTable';
import { UserModals } from '@/components/users/UserModals';
import { UserFilters } from '@/components/users/UserFilters';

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

    const fetchUsers = useCallback(async (page: number) => {
        try {
            setLoading(true);
            const filtersArray: any = {};
            if (searchTerm) filtersArray.search = searchTerm;
            if (roleFilter) filtersArray.role = roleFilter;
            if (statusFilter) filtersArray.status = statusFilter;

            const response = await adminApi.getUsers(page, 10, filtersArray);

            if (response.data.status === 'success') {
                setUsers(response.data.data.users);
                setPagination(response.data.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    }, [searchTerm, roleFilter, statusFilter]);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchUsers(currentPage);
    }, [currentPage, router, fetchUsers]);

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
            <UserFilters
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                roleFilter={roleFilter}
                setRoleFilter={setRoleFilter}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
            />

            {/* Users Table */}
            <div className="bg-white rounded-[2rem] shadow-2xl shadow-purple-500/5 border border-gray-100 overflow-hidden">
                <UserTable
                    users={users}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onBan={handleBan}
                    onSuspend={handleSuspend}
                    onActivate={handleActivate}
                />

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

            <UserModals
                showCreateModal={showCreateModal}
                setShowCreateModal={setShowCreateModal}
                showEditModal={showEditModal}
                setShowEditModal={setShowEditModal}
                editingUser={editingUser}
                handleCreateUser={handleCreateUser}
                handleUpdateUser={handleUpdateUser}
            />
        </div>
    );
}
