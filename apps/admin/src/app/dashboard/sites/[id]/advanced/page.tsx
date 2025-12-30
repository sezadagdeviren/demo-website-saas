'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { ArrowLeft as ArrowLeftIcon, Shield as ShieldIcon, Key as KeyIcon, Code as CodeIcon, Settings as SettingsIcon, Globe as GlobeIcon } from 'lucide-react';
import { DomainManagementForm } from '@/components/customize/DomainManagementForm';

const ArrowLeft = ArrowLeftIcon as any;
const Shield = ShieldIcon as any;
const Key = KeyIcon as any;
const Code = CodeIcon as any;
const Settings = SettingsIcon as any;
const Globe = GlobeIcon as any;
const Icon = (props: any) => {
    const { icon: LucideIcon, ...rest } = props;
    const Comp = LucideIcon as any;
    return <Comp {...rest} />;
};

type TabType = 'global-styles' | 'api-keys' | 'custom-code' | 'domains';

export default function AdvancedSettingsPage() {
    const params = useParams();
    const router = useRouter();
    const siteId = params.id as string;

    const [activeTab, setActiveTab] = useState<TabType>('global-styles');
    const [loading, setLoading] = useState(true);
    const [config, setConfig] = useState<any>(null);
    const [site, setSite] = useState<any>(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [configRes, siteRes] = await Promise.all([
                adminApi.getAdvancedConfig(siteId),
                adminApi.getSite(siteId),
            ]);

            if (configRes.data.status === 'success') {
                setConfig(configRes.data.data);
            }

            if (siteRes.data.status === 'success') {
                setSite(siteRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching config:', error);
        } finally {
            setLoading(false);
        }
    }, [siteId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    const tabs = [
        { id: 'global-styles' as TabType, name: 'Global Styles', icon: Settings },
        { id: 'domains' as TabType, name: 'Domains', icon: Globe },
        { id: 'api-keys' as TabType, name: 'API Keys', icon: Key },
        { id: 'custom-code' as TabType, name: 'Custom Code', icon: Code },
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
                        <div className="flex items-center gap-2">
                            <Shield className="h-6 w-6 text-red-600" />
                            <h1 className="text-3xl font-bold text-gray-900">Advanced Settings</h1>
                        </div>
                        <p className="mt-1 text-gray-600">
                            {site?.name || 'Loading...'} • Super Admin Only
                        </p>
                    </div>
                </div>
            </div>

            {/* Warning Banner */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-red-600 mt-0.5" />
                    <div>
                        <h3 className="font-semibold text-red-900">Super Admin Access Required</h3>
                        <p className="text-sm text-red-700 mt-1">
                            These settings can significantly affect site functionality. Only make changes if you understand the implications.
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
                                        ? 'bg-purple-50 text-purple-600'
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
                    {activeTab === 'global-styles' && (
                        <GlobalStylesForm
                            initialValues={config?.globalStyles}
                            siteId={siteId}
                            onSave={fetchData}
                        />
                    )}

                    {activeTab === 'api-keys' && (
                        <ApiKeysForm
                            initialValues={config?.apiKeys}
                            siteId={siteId}
                            onSave={fetchData}
                        />
                    )}

                    {activeTab === 'custom-code' && (
                        <CustomCodeForm
                            initialValues={config?.customCode}
                            siteId={siteId}
                            onSave={fetchData}
                        />
                    )}

                    {activeTab === 'domains' && (
                        <DomainManagementForm
                            siteId={siteId}
                            siteStatus={site?.status}
                            onStatusUpdate={async (newStatus: string) => {
                                await adminApi.updateSiteStatus(siteId, newStatus);
                                fetchData();
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

// Global Styles Form
function GlobalStylesForm({ initialValues = {}, siteId, onSave }: any) {
    const [maxWidth, setMaxWidth] = useState(initialValues.maxWidth || '1280px');
    const [gridColumns, setGridColumns] = useState(initialValues.gridColumns || 12);
    const [breakpoints, setBreakpoints] = useState(
        initialValues.breakpoints || { mobile: 640, tablet: 768, desktop: 1024 }
    );
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await adminApi.updateGlobalStyles(siteId, {
                maxWidth,
                gridColumns,
                breakpoints,
            });

            if (response.data.status === 'success') {
                alert('Global styles updated successfully!');
                onSave();
            }
        } catch (error) {
            console.error('Error saving global styles:', error);
            alert('Failed to save global styles');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Width
                </label>
                <input
                    type="text"
                    value={maxWidth}
                    onChange={(e) => setMaxWidth(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="1280px"
                />
                <p className="mt-1 text-sm text-gray-500">
                    Maximum content width (e.g., 1280px, 1440px, 100%)
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grid Columns
                </label>
                <input
                    type="number"
                    min="12"
                    max="24"
                    value={gridColumns}
                    onChange={(e) => setGridColumns(parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <p className="mt-1 text-sm text-gray-500">
                    Number of columns in the grid system (12-24)
                </p>
            </div>

            <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Breakpoints</h4>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mobile (px)
                    </label>
                    <input
                        type="number"
                        value={breakpoints.mobile}
                        onChange={(e) => setBreakpoints({ ...breakpoints, mobile: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tablet (px)
                    </label>
                    <input
                        type="number"
                        value={breakpoints.tablet}
                        onChange={(e) => setBreakpoints({ ...breakpoints, tablet: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Desktop (px)
                    </label>
                    <input
                        type="number"
                        value={breakpoints.desktop}
                        onChange={(e) => setBreakpoints({ ...breakpoints, desktop: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Saving...' : 'Save Global Styles'}
            </button>
        </form>
    );
}

// API Keys Form
function ApiKeysForm({ initialValues = {}, siteId, onSave }: any) {
    const [googleAnalytics, setGoogleAnalytics] = useState('');
    const [googleTagManager, setGoogleTagManager] = useState('');
    const [facebookPixel, setFacebookPixel] = useState('');
    const [aiApiKey, setAiApiKey] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await adminApi.updateApiKeys(siteId, {
                googleAnalytics,
                googleTagManager,
                facebookPixel,
                aiApiKey,
            });

            if (response.data.status === 'success') {
                alert('API keys updated and encrypted successfully!');
                onSave();
                // Clear form for security
                setGoogleAnalytics('');
                setGoogleTagManager('');
                setFacebookPixel('');
                setAiApiKey('');
            }
        } catch (error) {
            console.error('Error saving API keys:', error);
            alert('Failed to save API keys');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-yellow-800">
                    <strong>Security Notice:</strong> All API keys are encrypted before storage. Keys are never displayed after saving.
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Google Analytics ID
                </label>
                <input
                    type="text"
                    value={googleAnalytics}
                    onChange={(e) => setGoogleAnalytics(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                    placeholder="G-XXXXXXXXXX or UA-XXXXXXXXX-X"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Google Tag Manager ID
                </label>
                <input
                    type="text"
                    value={googleTagManager}
                    onChange={(e) => setGoogleTagManager(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                    placeholder="GTM-XXXXXXX"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facebook Pixel ID
                </label>
                <input
                    type="text"
                    value={facebookPixel}
                    onChange={(e) => setFacebookPixel(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                    placeholder="1234567890123456"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    AI API Key (OpenAI, etc.)
                </label>
                <input
                    type="password"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono"
                    placeholder="sk-..."
                />
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Encrypting & Saving...' : 'Save API Keys (Encrypted)'}
            </button>
        </form>
    );
}

// Custom Code Form
function CustomCodeForm({ initialValues = {}, siteId, onSave }: any) {
    const [customCSS, setCustomCSS] = useState(initialValues?.customCSS || '');
    const [customJS, setCustomJS] = useState(initialValues?.customJS || '');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await adminApi.updateCustomCode(siteId, {
                customCSS,
                customJS,
            });

            if (response.data.status === 'success') {
                alert('Custom code submitted for review!');
                onSave();
            }
        } catch (error) {
            console.error('Error saving custom code:', error);
            alert('Failed to save custom code');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-orange-800">
                    <strong>Review Required:</strong> Custom code will be reviewed before activation for security and performance.
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custom CSS
                </label>
                <textarea
                    value={customCSS}
                    onChange={(e) => setCustomCSS(e.target.value)}
                    rows={10}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                    placeholder="/* Your custom CSS here */"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custom JavaScript
                </label>
                <textarea
                    value={customJS}
                    onChange={(e) => setCustomJS(e.target.value)}
                    rows={10}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                    placeholder="// Your custom JavaScript here"
                />
                <p className="mt-1 text-sm text-gray-500">
                    Note: Code will be sandboxed and validated before deployment
                </p>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Submitting...' : 'Submit for Review'}
            </button>
        </form>
    );
}
