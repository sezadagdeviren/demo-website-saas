'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { BrandSettingsForm } from '@/components/BrandSettingsForm';
import { ArrowLeft, Palette, Image, Layout, Type, Code, Settings, Globe, Search } from 'lucide-react';
import { VisualContentForm } from '@/components/customize/VisualContentForm';
import { BlockManagementForm } from '@/components/customize/BlockManagementForm';
import { TypographyForm } from '@/components/customize/TypographyForm';
import { AdvancedCodeForm } from '@/components/customize/AdvancedCodeForm';
import { BlockContentForm } from '@/components/customize/BlockContentForm';
import { DomainManagementForm } from '@/components/customize/DomainManagementForm';
import { SeoAnalyticsForm } from '@/components/customize/SeoAnalyticsForm';

type TabType = 'branding' | 'content' | 'blocks' | 'typography' | 'advanced' | 'publishing' | 'seo';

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
        blocks: Array<{ id: string; order: number; visible: boolean; name?: string }>;
    };
    typography?: {
        headingFont?: string;
        bodyFont?: string;
        baseSize?: number;
    };
    customCode?: {
        customCSS?: string;
        customJS?: string;
    };
    contentData?: any;
    seo?: any;
    analytics?: any;
}

export default function SiteCustomizePage() {
    const params = useParams();
    const router = useRouter();
    const siteId = params.id as string;

    const [activeTab, setActiveTab] = useState<TabType>('branding');
    const [editingBlock, setEditingBlock] = useState<{ id: string; name: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const [customization, setCustomization] = useState<SiteCustomization | null>(null);
    const [site, setSite] = useState<any>(null);

    const fetchData = React.useCallback(async () => {
        try {
            setLoading(true);
            const [siteRes, customRes] = await Promise.all([
                adminApi.getSite(siteId),
                adminApi.getSiteCustomization(siteId)
            ]);

            if (siteRes.data.status === 'success') {
                setSite(siteRes.data.data);
            }

            if (customRes.data.status === 'success') {
                setCustomization(customRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching site data:', error);
        } finally {
            setLoading(false);
        }
    }, [siteId]);

    // Listen for messages from preview iframe
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data?.type === 'edit-block') {
                const blockId = event.data.blockId;
                setActiveTab('blocks');

                // Find block name from currently loaded blocks or defaults
                const blockList = customization?.blockOrder?.blocks || [];
                const block = blockList.find((b: any) => b.id === blockId);

                if (block) {
                    setEditingBlock({ id: block.id, name: block.name || block.id });
                } else {
                    // Fallback names
                    const names: any = {
                        hero: 'Hero Section',
                        about: 'About',
                        contact: 'Contact',
                        services: 'Services',
                        projects: 'Projects'
                    };
                    setEditingBlock({ id: blockId, name: names[blockId] || blockId });
                }
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [customization]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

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

    const handleSaveCode = async (values: any) => {
        try {
            const response = await adminApi.updateSiteCode(siteId, values);
            if (response.data.status === 'success') {
                alert('Custom code updated successfully!');
                fetchData();
            }
        } catch (error) {
            console.error('Error saving custom code:', error);
            alert('Failed to save custom code');
        }
    };

    const handleSaveSeo = async (values: any) => {
        try {
            const response = await adminApi.updateSiteSeo(siteId, values);
            if (response.data.status === 'success') {
                alert('SEO settings updated successfully!');
                fetchData();
            }
        } catch (error) {
            console.error('Error saving SEO:', error);
            alert('Failed to save SEO settings');
        }
    };

    const handleSaveAnalytics = async (values: any) => {
        try {
            const response = await adminApi.updateSiteAnalytics(siteId, values);
            if (response.data.status === 'success') {
                alert('Analytics settings updated successfully!');
                fetchData();
            }
        } catch (error) {
            console.error('Error saving analytics:', error);
            alert('Failed to save analytics settings');
        }
    };

    const handleSaveBlockContent = async (blockId: string, values: any) => {
        try {
            const currentContent = customization?.contentData || {};
            const updatedContent = {
                ...currentContent,
                [blockId]: values
            };
            const response = await adminApi.updateSiteContentData(siteId, updatedContent);
            if (response.data.status === 'success') {
                alert(`${editingBlock?.name} updated successfully!`);
                setEditingBlock(null);
                fetchData();
            }
        } catch (error) {
            console.error('Error saving block content:', error);
            alert('Failed to save block content');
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
        { id: 'advanced' as TabType, name: 'Advanced CSS/JS', icon: Code },
        { id: 'seo' as TabType, name: 'SEO & Analytics', icon: Search },
        { id: 'publishing' as TabType, name: 'Domain & Publishing', icon: Globe },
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
                {site && (
                    <a
                        href={`http://${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local'}`}
                        target="_blank"
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
                    >
                        View Live Site
                    </a>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Editor Column */}
                <div className="space-y-6">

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
                                <>
                                    {editingBlock ? (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 mb-4">
                                                <button
                                                    onClick={() => setEditingBlock(null)}
                                                    className="p-1 hover:bg-gray-100 rounded text-gray-500"
                                                >
                                                    ← Geri
                                                </button>
                                                <h3 className="font-semibold text-lg">{editingBlock.name} Düzenle</h3>
                                            </div>
                                            <BlockContentForm
                                                blockId={editingBlock.id}
                                                initialValues={customization?.contentData?.[editingBlock.id]}
                                                onSave={(values: any) => handleSaveBlockContent(editingBlock.id, values)}
                                                onCancel={() => setEditingBlock(null)}
                                            />
                                        </div>
                                    ) : (
                                        <BlockManagementForm
                                            initialValues={customization?.blockOrder}
                                            templateId={site?.templateId}
                                            onEditBlock={(id: string, name: string) => setEditingBlock({ id, name })}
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
                                </>
                            )}

                            {/* Typography Tab */}
                            {activeTab === 'typography' && (
                                <TypographyForm
                                    initialValues={customization?.typography}
                                    onSave={handleSaveTypography}
                                />
                            )}

                            {/* Advanced Tab */}
                            {activeTab === 'advanced' && (
                                <AdvancedCodeForm
                                    initialValues={customization?.customCode}
                                    onSave={handleSaveCode}
                                />
                            )}

                            {/* Publishing Tab */}
                            {activeTab === 'publishing' && (
                                <DomainManagementForm
                                    siteId={siteId}
                                    siteStatus={site?.status}
                                    onStatusUpdate={async (status: string) => {
                                        const res = await adminApi.updateSiteStatus(siteId, status);
                                        if (res.data.status === 'success') fetchData();
                                    }}
                                />
                            )}

                            {/* SEO & Analytics Tab */}
                            {activeTab === 'seo' && (
                                <SeoAnalyticsForm
                                    initialSeo={customization?.seo}
                                    initialAnalytics={customization?.analytics}
                                    onSaveSeo={handleSaveSeo}
                                    onSaveAnalytics={handleSaveAnalytics}
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* Preview Column */}
                <div className="hidden lg:block sticky top-6 self-start space-y-4">
                    <div className="bg-gray-900 rounded-t-xl p-3 flex items-center justify-between">
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500" />
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                        </div>
                        <div className="text-xs text-gray-400 font-mono">
                            {site?.slug}.{process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local'}
                        </div>
                    </div>
                    <div className="bg-white rounded-b-xl border border-gray-200 border-t-0 shadow-2xl overflow-hidden aspect-[9/16] lg:aspect-[16/10] relative">
                        {site ? (
                            <iframe
                                src={`http://${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local'}`}
                                className="w-full h-full border-0"
                                title="Site Preview"
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                                <p className="text-gray-400">Loading preview...</p>
                            </div>
                        )}
                    </div>
                    <p className="text-xs text-gray-500 text-center italic">
                        Real-time preview updates every 5 seconds
                    </p>
                </div>
            </div>
        </div>
    );
}

