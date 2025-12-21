'use client';

import React, { useState } from 'react';
import { Search, BarChart2, Globe, AlertCircle } from 'lucide-react';

export function SeoAnalyticsForm({ initialSeo = {}, initialAnalytics = {}, onSaveSeo, onSaveAnalytics }: any) {
    // SEO State
    const [seo, setSeo] = useState({
        title: initialSeo.title || '',
        description: initialSeo.description || '',
        keywords: initialSeo.keywords || '',
        ogImage: initialSeo.ogImage || '',
        noIndex: initialSeo.noIndex || false,
    });

    // Analytics State
    const [analytics, setAnalytics] = useState({
        googleAnalyticsId: initialAnalytics.googleAnalyticsId || '',
        facebookPixelId: initialAnalytics.facebookPixelId || '',
        tagManagerId: initialAnalytics.tagManagerId || '',
    });

    const [isLoadingSeo, setIsLoadingSeo] = useState(false);
    const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

    const handleSeoSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoadingSeo(true);
        try {
            await onSaveSeo(seo);
        } finally {
            setIsLoadingSeo(false);
        }
    };

    const handleAnalyticsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoadingAnalytics(true);
        try {
            await onSaveAnalytics(analytics);
        } finally {
            setIsLoadingAnalytics(false);
        }
    };

    return (
        <div className="space-y-12">
            {/* SEO Section */}
            <section>
                <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <Search className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">SEO Ayarları</h3>
                        <p className="text-sm text-gray-500">Sitenizin arama motorlarındaki görünümünü optimize edin.</p>
                    </div>
                </div>

                <form onSubmit={handleSeoSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 bg-white p-6 rounded-xl border border-gray-200">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Sayfa Başlığı (SEO Title)
                            </label>
                            <input
                                type="text"
                                value={seo.title}
                                onChange={(e) => setSeo({ ...seo, title: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="Maksimum 70 karakter"
                                maxLength={70}
                            />
                            <p className="mt-1 text-xs text-gray-400">{seo.title.length}/70 karakter</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Meta Açıklaması (Meta Description)
                            </label>
                            <textarea
                                value={seo.description}
                                onChange={(e) => setSeo({ ...seo, description: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="Arama sonuçlarında görünecek kısa açıklama (Maksimum 160 karakter)"
                                maxLength={160}
                            />
                            <p className="mt-1 text-xs text-gray-400">{seo.description.length}/160 karakter</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Anahtar Kelimeler (Keywords)
                            </label>
                            <input
                                type="text"
                                value={seo.keywords}
                                onChange={(e) => setSeo({ ...seo, keywords: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="virgül ile ayırın: emlak, satılık, kiralık"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Sosyal Medya Görseli (OG Image URL)
                            </label>
                            <input
                                type="url"
                                value={seo.ogImage}
                                onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="https://example.com/social-share.jpg"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="noIndex"
                                checked={seo.noIndex}
                                onChange={(e) => setSeo({ ...seo, noIndex: e.target.checked })}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label htmlFor="noIndex" className="text-sm font-medium text-gray-700">
                                Arama motorları bu siteyi dizine eklemesin (noindex)
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isLoadingSeo}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium"
                        >
                            {isLoadingSeo ? 'Kaydediliyor...' : 'SEO Ayarlarını Kaydet'}
                        </button>
                    </div>
                </form>
            </section>

            {/* Analytics Section */}
            <section>
                <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-green-100 rounded-lg">
                        <BarChart2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Analytics & Takip</h3>
                        <p className="text-sm text-gray-500">Ziyaretçi trafiğinizi takip etmek için araçları bağlayın.</p>
                    </div>
                </div>

                <form onSubmit={handleAnalyticsSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-xl border border-gray-200">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 text-blue-800">
                                Google Analytics ID (Measurement ID)
                            </label>
                            <input
                                type="text"
                                value={analytics.googleAnalyticsId}
                                onChange={(e) => setAnalytics({ ...analytics, googleAnalyticsId: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="G-XXXXXXXXXX"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1 text-green-800">
                                Google Tag Manager ID
                            </label>
                            <input
                                type="text"
                                value={analytics.tagManagerId}
                                onChange={(e) => setAnalytics({ ...analytics, tagManagerId: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="GTM-XXXXXXX"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1 text-purple-800">
                                Facebook Pixel ID
                            </label>
                            <input
                                type="text"
                                value={analytics.facebookPixelId}
                                onChange={(e) => setAnalytics({ ...analytics, facebookPixelId: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="1234567890123456"
                            />
                        </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-lg flex gap-3">
                        <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0" />
                        <p className="text-xs text-yellow-800">
                            Takip kodları sitenizin <code>&lt;head&gt;</code> bölümüne otomatik olarak eklenecektir. Değişikliklerin yansıması için sitenizi ziyaret edip kontrol edebilirsiniz.
                        </p>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isLoadingAnalytics}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-medium"
                        >
                            {isLoadingAnalytics ? 'Kaydediliyor...' : 'Takip Ayarlarını Kaydet'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
