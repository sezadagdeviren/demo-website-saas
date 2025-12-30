'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { Globe, Shield, Zap, ExternalLink, Settings, Edit, Activity } from 'lucide-react';

export default function SiteOverviewPage() {
    const params = useParams();
    const router = useRouter();
    const siteId = params.id as string;
    const [loading, setLoading] = useState(true);
    const [site, setSite] = useState<any>(null);

    const fetchSiteData = useCallback(async () => {
        try {
            setLoading(true);
            const response = await adminApi.getSites(1, 100); // Temporary until individual site get is stable
            const allSites = response.data.data.sites;
            const currentSite = allSites.find((s: any) => s.id === siteId);

            if (currentSite) {
                setSite(currentSite);
            } else {
                console.error('Site not found');
            }
        } catch (error) {
            console.error('Failed to fetch site data:', error);
        } finally {
            setLoading(false);
        }
    }, [siteId]);

    useEffect(() => {
        fetchSiteData();
    }, [fetchSiteData]);

    if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

    if (!site) return <div className="p-8 text-center"><p>Site bulunamadı.</p></div>;

    const siteUrl = site.deploymentUrl || `http://${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}`;

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{site.name}</h1>
                    <p className="text-gray-600 mt-2 flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        {siteUrl}
                    </p>
                </div>
                <div className="flex gap-4">
                    <a
                        href={siteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <ExternalLink className="h-4 w-4" />
                        Görüntüle
                    </a>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <Shield className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Durum</p>
                            <p className="font-bold text-lg">{site.status || 'ACTIVE'}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Zap className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Şablon</p>
                            <p className="font-bold text-lg">{site.template?.name}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <Activity className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Ortam</p>
                            <p className="font-bold text-lg">{site.environment}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-xl font-bold">Hızlı İşlemler</h2>
                    </div>
                    <div className="p-6 space-y-4">
                        <button
                            onClick={() => router.push(`/dashboard/sites/${siteId}/customize`)}
                            className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <Edit className="h-5 w-5 text-gray-400 group-hover:text-purple-600" />
                                <span className="font-medium">Site Tasarımını Özelleştir</span>
                            </div>
                            <span className="text-gray-400">→</span>
                        </button>
                        <button
                            onClick={() => router.push(`/dashboard/sites/${siteId}/advanced`)}
                            className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <Settings className="h-5 w-5 text-gray-400 group-hover:text-purple-600" />
                                <span className="font-medium">Gelişmiş Ayarlar (Domain & API)</span>
                            </div>
                            <span className="text-gray-400">→</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-xl font-bold">Müşteri Bilgileri</h2>
                    </div>
                    <div className="p-6">
                        <dl className="space-y-4">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Müşteri Adı</dt>
                                <dd className="text-lg font-semibold text-gray-900">{site.user?.name || '---'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">E-posta</dt>
                                <dd className="text-lg text-gray-900">{site.user?.email || '---'}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Oluşturulma Tarihi</dt>
                                <dd className="text-gray-900">{new Date(site.createdAt).toLocaleString('tr-TR')}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    );
}
