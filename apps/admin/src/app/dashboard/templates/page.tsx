'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Eye, Star, RefreshCw, AlertCircle, Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import { adminApi } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Template {
    id: string;
    name: string;
    description: string;
    type: string;
    isActive: boolean;
    thumbnailUrl?: string;
    price?: number;
    currency: string;
    createdAt: string;
    updatedAt: string;
}

export default function TemplatesPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        type: 'ECOMMERCE',
        isActive: true,
        thumbnailUrl: '',
        price: '',
        currency: 'TRY'
    });

    const fetchTemplates = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await adminApi.getTemplates();
            if (response.data.status === 'success') {
                setTemplates(response.data.data);
            } else {
                setError('Templates could not be loaded');
            }
        } catch (err: any) {
            console.error('Error fetching templates:', err);
            setError(err.response?.data?.error || 'An error occurred while fetching templates');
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
        fetchTemplates();
    }, [router, fetchTemplates]);

    const handleOpenModal = (template?: Template) => {
        if (template) {
            setEditingTemplate(template);
            setFormData({
                name: template.name,
                description: template.description,
                type: template.type,
                isActive: template.isActive,
                thumbnailUrl: template.thumbnailUrl || '',
                price: template.price?.toString() || '',
                currency: template.currency || 'TRY'
            });
        } else {
            setEditingTemplate(null);
            setFormData({
                name: '',
                description: '',
                type: 'ECOMMERCE',
                isActive: true,
                thumbnailUrl: '',
                price: '',
                currency: 'TRY'
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTemplate(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingTemplate) {
                await adminApi.updateTemplate(editingTemplate.id, formData);
            } else {
                await adminApi.createTemplate(formData);
            }
            fetchTemplates();
            handleCloseModal();
        } catch (err) {
            console.error('Error saving template:', err);
            alert('Failed to save template');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this template?')) return;
        try {
            await adminApi.deleteTemplate(id);
            fetchTemplates();
        } catch (err) {
            console.error('Error deleting template:', err);
            alert('Failed to delete template');
        }
    };

    const handleToggleStatus = async (templateId: string, currentStatus: boolean) => {
        try {
            const response = await adminApi.updateTemplate(templateId, { isActive: !currentStatus });
            if (response.data.success) {
                fetchTemplates();
            }
        } catch (err) {
            console.error('Error updating template status:', err);
            alert('Failed to update template status');
        }
    };

    if (loading && templates.length === 0) {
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
                    <h1 className="text-3xl font-bold text-gray-900">Templates</h1>
                    <p className="mt-2 text-gray-600">Manage available templates for the platform</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchTemplates}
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
                        Add New Template
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
                    <AlertCircle className="h-5 w-5" />
                    <p>{error}</p>
                </div>
            )}

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                    <div
                        key={template.id}
                        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group"
                    >
                        {/* Thumbnail */}
                        <div className="relative h-48 bg-gray-100 p-8 flex items-center justify-center">
                            <div className="text-8xl font-serif text-gray-200 select-none group-hover:scale-110 transition-transform duration-500">
                                {template.name.charAt(0)}
                            </div>
                            <div className="absolute top-3 right-3 flex gap-2">
                                <button
                                    onClick={() => handleToggleStatus(template.id, template.isActive)}
                                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${template.isActive
                                        ? 'bg-green-500 text-white shadow-lg'
                                        : 'bg-gray-300 text-white'
                                        }`}
                                >
                                    {template.isActive ? 'Active' : 'Inactive'}
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h3 className="font-semibold text-lg text-gray-900">{template.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm text-gray-500">{template.type}</p>
                                        <span className="text-sm font-bold text-purple-600">
                                            {template.price ? `${template.price} ${template.currency}` : 'Free'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => handleOpenModal(template)}
                                        className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(template.id)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            <p className="text-sm text-gray-600 mb-6 h-12 overflow-hidden line-clamp-2">
                                {template.description}
                            </p>

                            <div className="flex items-center gap-2 mb-6">
                                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-bold uppercase tracking-widest">
                                    {template.type}
                                </span>
                            </div>

                            <div className="flex gap-2">
                                <a
                                    href={`https://www.digitalcrossmarketing.com/templates/${template.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Eye className="h-4 w-4" />
                                    Live Preview
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="px-8 pt-8 pb-4 flex items-center justify-between border-b">
                            <h2 className="text-2xl font-serif text-gray-900">{editingTemplate ? 'Edit Template' : 'Add New Template'}</h2>
                            <button onClick={handleCloseModal} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Template Name</Label>
                                <Input
                                    className="rounded-xl border-gray-200"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Category</Label>
                                <select
                                    className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="ECOMMERCE">E-ticaret</option>
                                    <option value="LANDING">Landing</option>
                                    <option value="PORTFOLIO">Portfolio</option>
                                    <option value="BLOG">Blog</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Description</Label>
                                <textarea
                                    className="w-full p-3 min-h-[100px] rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Price</Label>
                                    <Input
                                        type="number"
                                        className="rounded-xl border-gray-200"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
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
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={formData.isActive}
                                    onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                />
                                <Label htmlFor="isActive" className="text-sm font-medium text-gray-700 cursor-pointer">Active and Visible</Label>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={handleCloseModal}>Cancel</Button>
                                <Button type="submit" className="flex-1 bg-purple-600 text-white rounded-xl hover:bg-purple-700">
                                    {editingTemplate ? 'Save Changes' : 'Create Template'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
