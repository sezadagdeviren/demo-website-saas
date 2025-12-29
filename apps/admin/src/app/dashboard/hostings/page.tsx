'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Server, Cpu, HardDrive, Database, RefreshCw, AlertCircle, Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import { adminApi } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface HostingPlan {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    cpu: string;
    ram: string;
    disk: string;
    isActive: boolean;
    features: any;
    createdAt: string;
}

export default function HostingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [plans, setPlans] = useState<HostingPlan[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<HostingPlan | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        currency: 'TRY',
        cpu: '',
        ram: '',
        disk: '',
        isActive: true,
        features: {}
    });

    const fetchPlans = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await adminApi.getHostingPlans();
            if (response.data.status === 'success') {
                setPlans(response.data.data);
            } else {
                setError('Hosting plans could not be loaded');
            }
        } catch (err: any) {
            console.error('Error fetching hosting plans:', err);
            setError(err.response?.data?.message || 'An error occurred while fetching hosting plans');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }
        fetchPlans();
    }, [router, fetchPlans]);

    const handleOpenModal = (plan?: HostingPlan) => {
        if (plan) {
            setEditingPlan(plan);
            setFormData({
                name: plan.name,
                description: plan.description || '',
                price: plan.price.toString(),
                currency: plan.currency || 'TRY',
                cpu: plan.cpu || '',
                ram: plan.ram || '',
                disk: plan.disk || '',
                isActive: plan.isActive,
                features: plan.features || {}
            });
        } else {
            setEditingPlan(null);
            setFormData({
                name: '',
                description: '',
                price: '',
                currency: 'TRY',
                cpu: '',
                ram: '',
                disk: '',
                isActive: true,
                features: {}
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPlan(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = {
                ...formData,
                price: parseFloat(formData.price),
                features: formData.features || {}
            };

            if (editingPlan) {
                await adminApi.updateHostingPlan(editingPlan.id, data);
            } else {
                await adminApi.createHostingPlan(data);
            }
            fetchPlans();
            handleCloseModal();
        } catch (err: any) {
            console.error('Error saving hosting plan:', err);
            alert(err.response?.data?.message || 'Failed to save hosting plan');
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to deactivate ${name}?`)) return;
        try {
            await adminApi.deleteHostingPlan(id);
            fetchPlans();
        } catch (err) {
            console.error('Error deactivating hosting plan:', err);
            alert('Failed to deactivate hosting plan');
        }
    };

    if (loading && plans.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Hosting Plans</h1>
                    <p className="mt-2 text-gray-600">Manage hosting tiers and resource limits</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchPlans}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                        title="Refresh"
                    >
                        <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        onClick={() => handleOpenModal()}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add New Plan
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
                    <AlertCircle className="h-5 w-5" />
                    <p>{error}</p>
                </div>
            )}

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((plan) => (
                    <div
                        key={plan.id}
                        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group"
                    >
                        {/* Header */}
                        <div className="p-6 border-b bg-gray-50/50">
                            <div className="flex items-start justify-between mb-2">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <Server className="h-6 w-6 text-purple-600" />
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => handleOpenModal(plan)}
                                        className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(plan.id, plan.name)}
                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <h3 className="font-bold text-xl text-gray-900">{plan.name}</h3>
                            <div className="flex items-baseline mt-1">
                                <span className="text-2xl font-black text-purple-600">{plan.price}</span>
                                <span className="ml-1 text-sm font-medium text-gray-500">{plan.currency}/month</span>
                            </div>
                        </div>

                        {/* Resources */}
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="p-2 bg-gray-50 rounded-lg">
                                    <Cpu className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                                    <p className="text-[10px] uppercase font-bold text-gray-400">CPU</p>
                                    <p className="text-sm font-semibold text-gray-900">{plan.cpu || '1 Core'}</p>
                                </div>
                                <div className="p-2 bg-gray-50 rounded-lg">
                                    <Database className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                                    <p className="text-[10px] uppercase font-bold text-gray-400">RAM</p>
                                    <p className="text-sm font-semibold text-gray-900">{plan.ram || '1 GB'}</p>
                                </div>
                                <div className="p-2 bg-gray-50 rounded-lg">
                                    <HardDrive className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                                    <p className="text-[10px] uppercase font-bold text-gray-400">Disk</p>
                                    <p className="text-sm font-semibold text-gray-900">{plan.disk || '10 GB'}</p>
                                </div>
                            </div>

                            <p className="text-sm text-gray-600 h-10 line-clamp-2">
                                {plan.description || 'Standard hosting plan with essential features.'}
                            </p>

                            <div className="pt-2 border-t flex items-center justify-between">
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${plan.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                    {plan.isActive ? 'Active' : 'Inactive'}
                                </span>
                                <span className="text-[10px] text-gray-400 uppercase font-bold">
                                    Created: {new Date(plan.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="px-8 pt-8 pb-4 flex items-center justify-between border-b">
                            <h2 className="text-2xl font-serif text-gray-900">{editingPlan ? 'Edit Hosting Plan' : 'Add Hosting Plan'}</h2>
                            <button onClick={handleCloseModal} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-4 max-h-[70vh] overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Plan Name</Label>
                                    <Input
                                        className="rounded-xl border-gray-200"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="e.g. Pro Hosting"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Price / Month</Label>
                                    <Input
                                        type="number"
                                        className="rounded-xl border-gray-200"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        required
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Currency</Label>
                                    <select
                                        className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        value={formData.currency}
                                        onChange={e => setFormData({ ...formData, currency: e.target.value })}
                                    >
                                        <option value="TRY">TRY</option>
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">CPU</Label>
                                    <Input
                                        className="rounded-xl border-gray-200"
                                        value={formData.cpu}
                                        onChange={e => setFormData({ ...formData, cpu: e.target.value })}
                                        placeholder="e.g. 2 Cores"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">RAM</Label>
                                    <Input
                                        className="rounded-xl border-gray-200"
                                        value={formData.ram}
                                        onChange={e => setFormData({ ...formData, ram: e.target.value })}
                                        placeholder="e.g. 4 GB"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Disk Space</Label>
                                    <Input
                                        className="rounded-xl border-gray-200"
                                        value={formData.disk}
                                        onChange={e => setFormData({ ...formData, disk: e.target.value })}
                                        placeholder="e.g. 50 GB NVMe"
                                    />
                                </div>
                                <div className="space-y-2 flex items-center pt-6">
                                    <input
                                        type="checkbox"
                                        id="plan-isActive"
                                        checked={formData.isActive}
                                        onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                    />
                                    <Label htmlFor="plan-isActive" className="ml-2 text-sm font-medium text-gray-700 cursor-pointer">Active</Label>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Description</Label>
                                <textarea
                                    className="w-full p-3 min-h-[80px] rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={handleCloseModal}>Cancel</Button>
                                <Button type="submit" className="flex-1 bg-purple-600 text-white rounded-xl hover:bg-purple-700">
                                    {editingPlan ? 'Save Changes' : 'Create Plan'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
