'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { BrandSettingsForm } from '@/components/BrandSettingsForm';
import {
    ArrowLeft as ArrowLeftIcon, Palette as PaletteIcon, Image as ImageIcon, Layout as LayoutIcon,
    Type as TypeIcon, Code as CodeIcon, Settings as SettingsIcon, Globe as GlobeIcon, Search as SearchIcon,
    Sparkles as SparklesIcon, Monitor as MonitorIcon, Smartphone as SmartphoneIcon, RotateCcw as RotateCcwIcon, Save as SaveIcon, Plus as PlusIcon, Trash2 as Trash2Icon
} from 'lucide-react';

const ArrowLeft = ArrowLeftIcon as any;
const Palette = PaletteIcon as any;
const ImageIconComp = ImageIcon as any;
const Layout = LayoutIcon as any;
const Type = TypeIcon as any;
const Code = CodeIcon as any;
const Settings = SettingsIcon as any;
const Globe = GlobeIcon as any;
const Search = SearchIcon as any;
const Sparkles = SparklesIcon as any;
const Monitor = MonitorIcon as any;
const Smartphone = SmartphoneIcon as any;
const RotateCcw = RotateCcwIcon as any;
const Save = SaveIcon as any;
const Plus = PlusIcon as any;
const Trash2 = Trash2Icon as any;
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
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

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

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data?.type === 'edit-block') {
                const blockId = event.data.blockId;
                setActiveTab('blocks');
                const blockList = customization?.blockOrder?.blocks || [];
                const block = blockList.find((b: any) => b.id === blockId);

                if (block) {
                    setEditingBlock({ id: block.id, name: block.name || block.id });
                } else {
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

    useEffect(() => {
        if (!customization) return;

        const iframe = document.querySelector('iframe');
        if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({
                type: 'live-update',
                config: customization
            }, '*');
        }
    }, [customization]);

    const handleSaveBranding = async (values: any) => {
        try {
            const response = await adminApi.updateSiteBranding(siteId, values);
            if (response.data.status === 'success') {
                fetchData();
            }
        } catch (error) {
            console.error('Error saving branding:', error);
        }
    };

    const handleSaveContent = async (values: any) => {
        try {
            const response = await adminApi.updateSiteVisualContent(siteId, values);
            if (response.data.status === 'success') {
                fetchData();
            }
        } catch (error) {
            console.error('Error saving content:', error);
        }
    };

    const handleSaveTypography = async (values: any) => {
        try {
            const response = await adminApi.updateSiteTypography(siteId, values);
            if (response.data.status === 'success') {
                fetchData();
            }
        } catch (error) {
            console.error('Error saving typography:', error);
        }
    };

    const handleSaveCode = async (values: any) => {
        try {
            const response = await adminApi.updateSiteCode(siteId, values);
            if (response.data.status === 'success') {
                fetchData();
            }
        } catch (error) {
            console.error('Error saving custom code:', error);
        }
    };

    const handleSaveSeo = async (values: any) => {
        try {
            const response = await adminApi.updateSiteSeo(siteId, values);
            if (response.data.status === 'success') {
                fetchData();
            }
        } catch (error) {
            console.error('Error saving SEO:', error);
        }
    };

    const handleSaveAnalytics = async (values: any) => {
        try {
            const response = await adminApi.updateSiteAnalytics(siteId, values);
            if (response.data.status === 'success') {
                fetchData();
            }
        } catch (error) {
            console.error('Error saving analytics:', error);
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
                setEditingBlock(null);
                fetchData();
            }
        } catch (error) {
            console.error('Error saving block content:', error);
        }
    };

    const tabs = [
        { id: 'branding' as TabType, name: 'Identity', icon: Palette, color: 'text-purple-600', bg: 'bg-purple-50' },
        { id: 'content' as TabType, name: 'Content', icon: Sparkles, color: 'text-pink-600', bg: 'bg-pink-50' },
        { id: 'blocks' as TabType, name: 'Structure', icon: Layout, color: 'text-blue-600', bg: 'bg-blue-50' },
        { id: 'visuals' as TabType, name: 'Media', icon: ImageIcon, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { id: 'typography' as TabType, name: 'Fonts', icon: Type, color: 'text-amber-600', bg: 'bg-amber-50' },
        { id: 'seo' as TabType, name: 'Search Engine', icon: Search, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { id: 'advanced' as TabType, name: 'Protocol', icon: Code, color: 'text-rose-600', bg: 'bg-rose-50' },
        { id: 'settings' as TabType, name: 'Kernel', icon: Settings, color: 'text-slate-600', bg: 'bg-slate-50' },
    ];

    if (loading && !customization) {
        return (
            <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-600/10 border-t-blue-600 rounded-full animate-spin"></div>
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-blue-500" />
                </div>
                <p className="text-gray-500 font-semibold tracking-tight">Initializing Designer Suite...</p>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col gap-6 overflow-hidden">
            {/* 1. Header Area */}
            <div className="bg-white rounded-[2rem] border border-gray-100 p-6 shadow-sm flex items-center justify-between shrink-0">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => router.back()}
                        className="w-12 h-12 flex items-center justify-center bg-gray-50 hover:bg-white border border-gray-100 rounded-xl transition-all"
                    >
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                            {site?.name}
                            <div className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-black uppercase rounded-md">Simple Site Template</div>
                        </h1>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Customization Dashboard</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-gray-50 p-1 rounded-xl border border-gray-100 flex gap-1">
                        <button
                            onClick={() => setViewMode('desktop')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'desktop' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400'}`}
                        >
                            <Monitor className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('mobile')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'mobile' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400'}`}
                        >
                            <Smartphone className="h-4 w-4" />
                        </button>
                    </div>
                    {site && (
                        <a
                            href={site.deploymentUrl || `${typeof window !== 'undefined' ? window.location.protocol : 'http:'}//${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}`}
                            target="_blank"
                            className="h-11 px-6 bg-purple-600 text-white rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-purple-700 transition-all active:scale-95 shadow-lg shadow-purple-100"
                        >
                            <Save className="h-4 w-4" />
                            Live Preview
                        </a>
                    )}
                </div>
            </div>

            {/* 2. Main Workspace (Sidebars & Preview) */}
            <div className="flex-1 flex gap-6 overflow-hidden">

                {/* 2.1 Tab Sidebar (Fixed Width) */}
                <div className="w-72 bg-white rounded-[2rem] border border-gray-100 p-4 shadow-sm h-full overflow-y-auto shrink-0 scrollbar-hide">
                    <div className="space-y-1">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => { setActiveTab(tab.id); setEditingBlock(null); }}
                                    className={`group flex items-center gap-4 p-4 rounded-2xl w-full transition-all duration-300 ${isActive
                                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                >
                                    <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-white/20' : 'bg-gray-100 group-hover:bg-white'}`}>
                                        <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                                    </div>
                                    <div className="text-left overflow-hidden">
                                        <p className="font-bold text-sm tracking-tight truncate">{tab.name}</p>
                                        <p className={`text-[10px] font-medium opacity-60 ${isActive ? 'text-white' : 'text-gray-400'}`}>Customize</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 2.2 Editor Panel (Scrollable Middle) */}
                <div className="w-[500px] bg-white rounded-[2rem] border border-gray-100 shadow-sm flex flex-col h-full overflow-hidden shrink-0">
                    <div className="p-6 border-b border-gray-50 bg-gray-50/30 shrink-0">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black text-gray-900 tracking-tight flex items-center gap-2 uppercase">
                                {tabs.find(t => t.id === activeTab)?.name}
                            </h2>
                        </div>
                    </div>

                    <div className="p-8 flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
                        <div className="animate-in fade-in duration-500">
                            {activeTab === 'branding' && (
                                <BrandSettingsForm
                                    initialValues={customization?.brandSettings}
                                    onSave={handleSaveBranding}
                                />
                            )}

                            {activeTab === 'content' && (
                                <VisualContentForm
                                    initialValues={customization?.visualContent}
                                    onSave={handleSaveContent}
                                />
                            )}

                            {activeTab === 'blocks' && (
                                <>
                                    {editingBlock ? (
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-2xl border border-purple-100">
                                                <button
                                                    onClick={() => setEditingBlock(null)}
                                                    className="p-2 bg-white rounded-xl shadow-sm hover:bg-gray-50 transition-colors"
                                                >
                                                    <ArrowLeft className="h-4 w-4 text-gray-600" />
                                                </button>
                                                <div>
                                                    <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest">Editing Block</p>
                                                    <h3 className="font-bold text-gray-900">{editingBlock.name}</h3>
                                                </div>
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
                                                        fetchData();
                                                    }
                                                } catch (error) {
                                                    console.error('Error saving blocks:', error);
                                                }
                                            }}
                                        />
                                    )}
                                </>
                            )}

                            {activeTab === 'typography' && (
                                <TypographyForm
                                    initialValues={customization?.typography}
                                    onSave={handleSaveTypography}
                                />
                            )}

                            {activeTab === 'advanced' && (
                                <AdvancedCodeForm
                                    initialValues={customization?.customCode}
                                    onSave={handleSaveCode}
                                />
                            )}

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

                {/* 2.3 Preview Panel (Fixed Sticky-like) */}
                <div className="flex-1 bg-white rounded-[2rem] border border-gray-100 shadow-sm flex flex-col h-full overflow-hidden">
                    {/* Browser Toolbar */}
                    <div className="h-14 bg-gray-50 border-b border-gray-100 flex items-center justify-between px-6 shrink-0">
                        <div className="flex gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                            <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                        </div>
                        <div className="flex-1 max-w-sm mx-auto bg-white rounded-lg border border-gray-200 px-4 py-1.5 flex items-center gap-2">
                            <Globe className="h-3 w-3 text-gray-300" />
                            <span className="text-[10px] font-mono text-gray-400 truncate tracking-tight">
                                {site.deploymentUrl ? site.deploymentUrl.replace(/^https?:\/\//, '') : `${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}`}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Live Sync</span>
                            </div>
                        </div>
                    </div>

                    {/* Iframe Preview Container */}
                    <div className="flex-1 bg-gray-100/50 p-6 flex items-center justify-center overflow-auto">
                        <div className={`bg-white shadow-2xl transition-all duration-500 ease-in-out h-full overflow-hidden ${viewMode === 'mobile' ? 'w-[375px] rounded-[3rem] border-[12px] border-gray-900 ring-4 ring-gray-800' : 'w-full rounded-xl border border-gray-200'}`}>
                            {site ? (
                                <iframe
                                    src={site.deploymentUrl || `${typeof window !== 'undefined' ? window.location.protocol : 'http:'}//${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}`}
                                    className="w-full h-full border-0"
                                    title="Site Preview"
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                                    <RotateCcw className="h-8 w-8 text-purple-200 animate-spin" />
                                    <p className="text-gray-400 font-medium">Loading Preview...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
