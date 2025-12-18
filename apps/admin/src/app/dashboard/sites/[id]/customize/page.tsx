'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { BrandSettingsForm } from '@/components/BrandSettingsForm';
import { ArrowLeft, Palette, Image, Layout, Type } from 'lucide-react';

type TabType = 'branding' | 'content' | 'blocks' | 'typography';

interface SiteCustomization {
    brandSettings?: {
        primaryColor?: string;
        secondaryColor?: string;
        logo?: string;
        favicon?: string;
    };
    visualContent?: {
        heroBanner?: string;
        heroVideo?: string;
        aboutImage?: string;
        galleryImages?: string[];
    };
    blockOrder?: {
        blocks: Array<{ id: string; order: number; visible: boolean }>;
    };
    typography?: {
        headingFont?: string;
        bodyFont?: string;
    };
}

export default function SiteCustomizePage() {
    const params = useParams();
    const router = useRouter();
    const siteId = params.id as string;

    const [activeTab, setActiveTab] = useState<TabType>('branding');
    const [loading, setLoading] = useState(true);
    const [customization, setCustomization] = useState<SiteCustomization | null>(null);
    const [site, setSite] = useState<any>(null);

    useEffect(() => {
        fetchData();
    }, [siteId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [customRes, siteRes] = await Promise.all([
                adminApi.getSiteCustomization(siteId),
                adminApi.getSite(siteId),
            ]);

            if (customRes.data.status === 'success') {
                setCustomization(customRes.data.data);
            }

            if (siteRes.data.status === 'success') {
                setSite(siteRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching customization:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveBranding = async (values: any) => {
        try {
            const response = await adminApi.updateSiteBranding(siteId, values);
            if (response.data.status === 'success') {
                alert('Branding updated successfully!');
                fetchData();
            }
        } catch (error) {
            console.error('Error saving branding:', error);
            alert('Failed to save branding');
        }
    };

    const handleSaveContent = async (values: any) => {
        try {
            const response = await adminApi.updateSiteVisualContent(siteId, values);
            if (response.data.status === 'success') {
                alert('Content updated successfully!');
                fetchData();
            }
        } catch (error) {
            console.error('Error saving content:', error);
            alert('Failed to save content');
        }
    };

    const handleSaveTypography = async (values: any) => {
        try {
            const response = await adminApi.updateSiteTypography(siteId, values);
            if (response.data.status === 'success') {
                alert('Typography updated successfully!');
                fetchData();
            }
        } catch (error) {
            console.error('Error saving typography:', error);
            alert('Failed to save typography');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const tabs = [
        { id: 'branding' as TabType, name: 'Brand Identity', icon: Palette },
        { id: 'content' as TabType, name: 'Visual Content', icon: Image },
        { id: 'blocks' as TabType, name: 'Block Management', icon: Layout },
        { id: 'typography' as TabType, name: 'Typography', icon: Type },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Customize Site</h1>
                        <p className="mt-1 text-gray-600">
                            {site?.name || 'Loading...'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="border-b border-gray-200">
                    <div className="flex gap-1 p-2">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === tab.id
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {tab.name}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="p-6">
                    {/* Branding Tab */}
                    {activeTab === 'branding' && (
                        <BrandSettingsForm
                            initialValues={customization?.brandSettings}
                            onSave={handleSaveBranding}
                        />
                    )}

                    {/* Visual Content Tab */}
                    {activeTab === 'content' && (
                        <VisualContentForm
                            initialValues={customization?.visualContent}
                            onSave={handleSaveContent}
                        />
                    )}

                    {/* Blocks Tab */}
                    {activeTab === 'blocks' && (
                        <BlockManagementForm
                            initialValues={customization?.blockOrder}
                            onSave={async (values: any) => {
                                try {
                                    const response = await adminApi.updateSiteBlocks(siteId, values);
                                    if (response.data.status === 'success') {
                                        alert('Blocks updated successfully!');
                                        fetchData();
                                    }
                                } catch (error) {
                                    console.error('Error saving blocks:', error);
                                    alert('Failed to save blocks');
                                }
                            }}
                        />
                    )}

                    {/* Typography Tab */}
                    {activeTab === 'typography' && (
                        <TypographyForm
                            initialValues={customization?.typography}
                            onSave={handleSaveTypography}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

// Visual Content Form Component
function VisualContentForm({ initialValues = {}, onSave }: any) {
    const [heroBanner, setHeroBanner] = useState(initialValues.heroBanner || '');
    const [heroVideo, setHeroVideo] = useState(initialValues.heroVideo || '');
    const [aboutImage, setAboutImage] = useState(initialValues.aboutImage || '');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ heroBanner, heroVideo, aboutImage });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hero Banner URL
                </label>
                <input
                    type="url"
                    value={heroBanner}
                    onChange={(e) => setHeroBanner(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/banner.jpg"
                />
                {heroBanner && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                        <img src={heroBanner} alt="Hero banner preview" className="w-full max-h-48 object-cover rounded" />
                    </div>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hero Video URL (YouTube/Vimeo)
                </label>
                <input
                    type="url"
                    value={heroVideo}
                    onChange={(e) => setHeroVideo(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://youtube.com/embed/..."
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    About Section Image URL
                </label>
                <input
                    type="url"
                    value={aboutImage}
                    onChange={(e) => setAboutImage(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/about.jpg"
                />
                {aboutImage && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                        <img src={aboutImage} alt="About image preview" className="w-full max-h-48 object-cover rounded" />
                    </div>
                )}
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
        </form>
    );
}

// Block Management Form Component
function BlockManagementForm({ initialValues = {}, onSave }: any) {
    const defaultBlocks = [
        { id: 'hero', order: 1, visible: true, name: 'Hero Section' },
        { id: 'about', order: 2, visible: true, name: 'About Section' },
        { id: 'services', order: 3, visible: true, name: 'Services Section' },
        { id: 'portfolio', order: 4, visible: true, name: 'Portfolio Section' },
        { id: 'testimonials', order: 5, visible: true, name: 'Testimonials' },
        { id: 'contact', order: 6, visible: true, name: 'Contact Section' },
    ];

    const [blocks, setBlocks] = useState(initialValues.blocks || defaultBlocks);
    const [isLoading, setIsLoading] = useState(false);

    const toggleVisibility = (id: string) => {
        setBlocks(blocks.map((block: any) =>
            block.id === id ? { ...block, visible: !block.visible } : block
        ));
    };

    const moveUp = (index: number) => {
        if (index === 0) return;
        const newBlocks = [...blocks];
        [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
        newBlocks.forEach((block, idx) => block.order = idx + 1);
        setBlocks(newBlocks);
    };

    const moveDown = (index: number) => {
        if (index === blocks.length - 1) return;
        const newBlocks = [...blocks];
        [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];
        newBlocks.forEach((block, idx) => block.order = idx + 1);
        setBlocks(newBlocks);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ blocks });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
                {blocks.map((block: any, index: number) => (
                    <div
                        key={block.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex flex-col gap-1">
                                <button
                                    type="button"
                                    onClick={() => moveUp(index)}
                                    disabled={index === 0}
                                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                                >
                                    ↑
                                </button>
                                <button
                                    type="button"
                                    onClick={() => moveDown(index)}
                                    disabled={index === blocks.length - 1}
                                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                                >
                                    ↓
                                </button>
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">{block.name}</p>
                                <p className="text-sm text-gray-500">Order: {block.order}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => toggleVisibility(block.id)}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${block.visible
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-200 text-gray-600'
                                }`}
                        >
                            {block.visible ? 'Visible' : 'Hidden'}
                        </button>
                    </div>
                ))}
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Saving...' : 'Save Block Order'}
            </button>
        </form>
    );
}

// Typography Form Component
function TypographyForm({ initialValues = {}, onSave }: any) {
    const [headingFont, setHeadingFont] = useState(initialValues.headingFont || 'Inter');
    const [bodyFont, setBodyFont] = useState(initialValues.bodyFont || 'Inter');
    const [isLoading, setIsLoading] = useState(false);

    const fonts = ['Inter', 'Roboto', 'Montserrat', 'Playfair', 'Open Sans'];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ headingFont, bodyFont });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Heading Font
                </label>
                <select
                    value={headingFont}
                    onChange={(e) => setHeadingFont(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    {fonts.map((font) => (
                        <option key={font} value={font} style={{ fontFamily: font }}>
                            {font}
                        </option>
                    ))}
                </select>
                <p className="mt-2 text-2xl font-bold" style={{ fontFamily: headingFont }}>
                    Preview Heading Text
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Body Font
                </label>
                <select
                    value={bodyFont}
                    onChange={(e) => setBodyFont(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    {fonts.map((font) => (
                        <option key={font} value={font} style={{ fontFamily: font }}>
                            {font}
                        </option>
                    ))}
                </select>
                <p className="mt-2 text-base" style={{ fontFamily: bodyFont }}>
                    Preview body text. This is how your content will look on the site.
                </p>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Saving...' : 'Save Typography'}
            </button>
        </form>
    );
}
