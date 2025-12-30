'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { ArrowLeft as ArrowLeftIcon, Save as SaveIcon, Plus as PlusIcon, Trash2 as Trash2Icon } from 'lucide-react';

const ArrowLeft = ArrowLeftIcon as any;
const Save = SaveIcon as any;
const Plus = PlusIcon as any;
const Trash2 = Trash2Icon as any;

export default function ContentManagementPage() {
    const params = useParams();
    const router = useRouter();
    const siteId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [site, setSite] = useState<any>(null);
    const [content, setContent] = useState<any>({
        hero: {
            name: '',
            title: '',
            subtitle: '',
            description: '',
            image: '',
            ctaButtons: []
        },
        about: {
            title: '',
            description: '',
            image: '',
            stats: []
        },
        services: {
            title: '',
            subtitle: '',
            items: []
        }
    });

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [siteRes, contentRes] = await Promise.all([
                adminApi.getSite(siteId),
                adminApi.getSiteContent(siteId),
            ]);

            if (siteRes.data.status === 'success') {
                setSite(siteRes.data.data);
            }

            if (contentRes.data.status === 'success' && contentRes.data.data.contentData) {
                setContent(contentRes.data.data.contentData);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    }, [siteId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSave = async () => {
        try {
            setSaving(true);
            const response = await adminApi.updateSiteContent(siteId, { contentData: content });

            if (response.data.status === 'success') {
                alert('Content saved successfully!');
            }
        } catch (error) {
            console.error('Error saving content:', error);
            alert('Failed to save content');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold">Content Management</h1>
                        <p className="text-gray-600">{site?.name}</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save All Changes'}
                </button>
            </div>

            {/* Hero Section */}
            <div className="bg-white rounded-lg border p-6 space-y-4">
                <h2 className="text-2xl font-bold">Hero Section</h2>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Name</label>
                        <input
                            type="text"
                            value={content.hero.name}
                            onChange={(e) => setContent({
                                ...content,
                                hero: { ...content.hero, name: e.target.value }
                            })}
                            className="w-full px-4 py-2 border rounded-lg"
                            placeholder="Alex Johnson"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Title</label>
                        <input
                            type="text"
                            value={content.hero.title}
                            onChange={(e) => setContent({
                                ...content,
                                hero: { ...content.hero, title: e.target.value }
                            })}
                            className="w-full px-4 py-2 border rounded-lg"
                            placeholder="Professional Designer"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-sm font-medium mb-2">Description</label>
                        <textarea
                            value={content.hero.description}
                            onChange={(e) => setContent({
                                ...content,
                                hero: { ...content.hero, description: e.target.value }
                            })}
                            rows={3}
                            className="w-full px-4 py-2 border rounded-lg"
                            placeholder="I create stunning digital experiences..."
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-sm font-medium mb-2">Hero Image URL</label>
                        <input
                            type="url"
                            value={content.hero.image}
                            onChange={(e) => setContent({
                                ...content,
                                hero: { ...content.hero, image: e.target.value }
                            })}
                            className="w-full px-4 py-2 border rounded-lg"
                            placeholder="https://..."
                        />
                    </div>
                </div>
            </div>

            {/* About Section */}
            <div className="bg-white rounded-lg border p-6 space-y-4">
                <h2 className="text-2xl font-bold">About Section</h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Title</label>
                        <input
                            type="text"
                            value={content.about.title}
                            onChange={(e) => setContent({
                                ...content,
                                about: { ...content.about, title: e.target.value }
                            })}
                            className="w-full px-4 py-2 border rounded-lg"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Description</label>
                        <textarea
                            value={content.about.description}
                            onChange={(e) => setContent({
                                ...content,
                                about: { ...content.about, description: e.target.value }
                            })}
                            rows={4}
                            className="w-full px-4 py-2 border rounded-lg"
                        />
                    </div>

                    {/* Stats */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium">Statistics</label>
                            <button
                                onClick={() => {
                                    const newStats = [...(content.about.stats || []), { label: '', value: '' }];
                                    setContent({
                                        ...content,
                                        about: { ...content.about, stats: newStats }
                                    });
                                }}
                                className="flex items-center gap-2 px-3 py-1 text-sm bg-blue-600 text-white rounded-lg"
                            >
                                <Plus className="h-4 w-4" />
                                Add Stat
                            </button>
                        </div>

                        <div className="space-y-2">
                            {(content.about.stats || []).map((stat: any, index: number) => (
                                <div key={index} className="flex gap-2">
                                    <input
                                        type="text"
                                        value={stat.value}
                                        onChange={(e) => {
                                            const newStats = [...content.about.stats];
                                            newStats[index].value = e.target.value;
                                            setContent({
                                                ...content,
                                                about: { ...content.about, stats: newStats }
                                            });
                                        }}
                                        className="w-1/3 px-4 py-2 border rounded-lg"
                                        placeholder="10+"
                                    />
                                    <input
                                        type="text"
                                        value={stat.label}
                                        onChange={(e) => {
                                            const newStats = [...content.about.stats];
                                            newStats[index].label = e.target.value;
                                            setContent({
                                                ...content,
                                                about: { ...content.about, stats: newStats }
                                            });
                                        }}
                                        className="flex-1 px-4 py-2 border rounded-lg"
                                        placeholder="Years Experience"
                                    />
                                    <button
                                        onClick={() => {
                                            const newStats = content.about.stats.filter((_: any, i: number) => i !== index);
                                            setContent({
                                                ...content,
                                                about: { ...content.about, stats: newStats }
                                            });
                                        }}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Services Section */}
            <div className="bg-white rounded-lg border p-6 space-y-4">
                <h2 className="text-2xl font-bold">Services Section</h2>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Title</label>
                            <input
                                type="text"
                                value={content.services.title}
                                onChange={(e) => setContent({
                                    ...content,
                                    services: { ...content.services, title: e.target.value }
                                })}
                                className="w-full px-4 py-2 border rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Subtitle</label>
                            <input
                                type="text"
                                value={content.services.subtitle}
                                onChange={(e) => setContent({
                                    ...content,
                                    services: { ...content.services, subtitle: e.target.value }
                                })}
                                className="w-full px-4 py-2 border rounded-lg"
                            />
                        </div>
                    </div>

                    {/* Service Items */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium">Service Items</label>
                            <button
                                onClick={() => {
                                    const newItems = [...(content.services.items || []), { icon: '🎨', title: '', description: '' }];
                                    setContent({
                                        ...content,
                                        services: { ...content.services, items: newItems }
                                    });
                                }}
                                className="flex items-center gap-2 px-3 py-1 text-sm bg-blue-600 text-white rounded-lg"
                            >
                                <Plus className="h-4 w-4" />
                                Add Service
                            </button>
                        </div>

                        <div className="space-y-3">
                            {(content.services.items || []).map((item: any, index: number) => (
                                <div key={index} className="p-4 border rounded-lg space-y-2">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={item.icon}
                                            onChange={(e) => {
                                                const newItems = [...content.services.items];
                                                newItems[index].icon = e.target.value;
                                                setContent({
                                                    ...content,
                                                    services: { ...content.services, items: newItems }
                                                });
                                            }}
                                            className="w-20 px-4 py-2 border rounded-lg text-center"
                                            placeholder="🎨"
                                        />
                                        <input
                                            type="text"
                                            value={item.title}
                                            onChange={(e) => {
                                                const newItems = [...content.services.items];
                                                newItems[index].title = e.target.value;
                                                setContent({
                                                    ...content,
                                                    services: { ...content.services, items: newItems }
                                                });
                                            }}
                                            className="flex-1 px-4 py-2 border rounded-lg"
                                            placeholder="Service Title"
                                        />
                                        <button
                                            onClick={() => {
                                                const newItems = content.services.items.filter((_: any, i: number) => i !== index);
                                                setContent({
                                                    ...content,
                                                    services: { ...content.services, items: newItems }
                                                });
                                            }}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                    <textarea
                                        value={item.description}
                                        onChange={(e) => {
                                            const newItems = [...content.services.items];
                                            newItems[index].description = e.target.value;
                                            setContent({
                                                ...content,
                                                services: { ...content.services, items: newItems }
                                            });
                                        }}
                                        rows={2}
                                        className="w-full px-4 py-2 border rounded-lg"
                                        placeholder="Service description"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
