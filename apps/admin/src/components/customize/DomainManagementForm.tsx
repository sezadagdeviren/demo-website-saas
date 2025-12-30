'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/lib/api-client';
import { Settings as SettingsIcon, Globe as GlobeIcon } from 'lucide-react';

const Settings = SettingsIcon as any;
const Globe = GlobeIcon as any;

// Domain & Publishing Management Component
export function DomainManagementForm({ siteId, siteStatus, onStatusUpdate }: any) {
    const [domains, setDomains] = useState<any[]>([]);
    const [newDomain, setNewDomain] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    const fetchDomains = useCallback(async () => {
        try {
            const res = await adminApi.getSiteDomains(siteId);
            if (res.data.status === 'success') {
                setDomains(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching domains:', error);
        } finally {
            setIsFetching(false);
        }
    }, [siteId]);

    useEffect(() => {
        fetchDomains();
    }, [fetchDomains]);

    const handleAddDomain = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDomain) return;
        setIsLoading(true);
        try {
            const res = await adminApi.addSiteDomain(siteId, newDomain);
            if (res.data.status === 'success') {
                setNewDomain('');
                fetchDomains();
                alert(res.data.message);
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Domain eklenemedi');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteDomain = async (domainId: string) => {
        if (!confirm('Alan adını silmek istediğinize emin misiniz?')) return;
        try {
            await adminApi.removeSiteDomain(siteId, domainId);
            fetchDomains();
        } catch (error) {
            alert('Domain silinemedi');
        }
    };

    const handleVerifyDomain = async (domainId: string) => {
        try {
            const res = await adminApi.verifySiteDomain(siteId, domainId);
            if (res.data.status === 'success') {
                fetchDomains();
                alert('Alan adı başarıyla doğrulandı!');
            }
        } catch (error) {
            alert('Doğrulama başarısız. DNS kayıtlarını kontrol edin.');
        }
    };

    return (
        <div className="space-y-8">
            {/* Site Status Section */}
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Settings className="h-5 w-5 text-gray-400" />
                    Yayın Durumu
                </h3>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-600">Siteniz şu an dış dünyaya <strong>{siteStatus === 'ACTIVE' ? 'açık' : 'kapalı'}</strong>.</p>
                    </div>
                    <div className="flex gap-2">
                        {siteStatus === 'ACTIVE' ? (
                            <button
                                onClick={() => onStatusUpdate('SUSPENDED')}
                                className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 font-medium"
                            >
                                Yayını Durdur
                            </button>
                        ) : (
                            <button
                                onClick={() => onStatusUpdate('ACTIVE')}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                            >
                                Yayına Al
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Custom Domain Section */}
            <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Globe className="h-5 w-5 text-gray-400" />
                    Özel Alan Adı (Custom Domain)
                </h3>

                <form onSubmit={handleAddDomain} className="flex gap-2 mb-6">
                    <input
                        type="text"
                        placeholder="example.com"
                        value={newDomain}
                        onChange={(e) => setNewDomain(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {isLoading ? 'Ekleniyor...' : 'Ekle'}
                    </button>
                </form>

                {isFetching ? (
                    <div className="animate-pulse space-y-2">
                        <div className="h-12 bg-gray-100 rounded-lg"></div>
                        <div className="h-12 bg-gray-100 rounded-lg"></div>
                    </div>
                ) : domains.length > 0 ? (
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-3">Alan Adı</th>
                                    <th className="px-6 py-3">Durum</th>
                                    <th className="px-6 py-3 text-right">İşlemler</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {domains.map((d) => (
                                    <tr key={d.id}>
                                        <td className="px-6 py-4 font-medium">{d.domain}</td>
                                        <td className="px-6 py-4">
                                            {d.status === 'ACTIVE' ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    Doğrulandı
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                    Bekleniyor
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            {d.status !== 'ACTIVE' && (
                                                <button
                                                    onClick={() => handleVerifyDomain(d.id)}
                                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                >
                                                    Doğrula
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDeleteDomain(d.id)}
                                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                                            >
                                                Sil
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-10 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-500">Henüz bir özel alan adı eklemediniz.</p>
                    </div>
                )}
            </div>

            {/* DNS Instructions */}
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                <h4 className="font-semibold text-blue-900 mb-2">DNS Ayarları Nasıl Yapılır?</h4>
                <p className="text-sm text-blue-800 mb-4">
                    Özel alan adınızın sitemize yönlenmesi için domain sağlayıcınızın (Godaddy, Namecheap vb.) panelinden aşağıdaki kayıtları eklemeniz gerekmektedir:
                </p>
                <div className="bg-white p-4 rounded-lg border border-blue-200 font-mono text-xs space-y-2">
                    <p><span className="text-gray-400">Type:</span> CNAME</p>
                    <p><span className="text-gray-400">Host:</span> @</p>
                    <p><span className="text-gray-400">Value:</span> cname.demosaas.com</p>
                </div>
            </div>
        </div>
    );
}
