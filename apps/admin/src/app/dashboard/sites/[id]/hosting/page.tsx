'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';
import { GeneralTab } from '@/components/hosting/GeneralTab';
import { ConnectionTab } from '@/components/hosting/ConnectionTab';
import { ResourcesTab } from '@/components/hosting/ResourcesTab';
import { BackupTab } from '@/components/hosting/BackupTab';

interface HostingInfo {
    id: string;
    name: string;
    slug: string;
    hostingProvider: string;
    hostingType: string;
    deploymentUrl?: string;
    serverIp?: string;
    serverHostname?: string;
    ftpHost?: string;
    ftpPort?: number;
    ftpUsername?: string;
    ftpPassword?: string;
    dbHost?: string;
    dbPort?: number;
    dbName?: string;
    dbUsername?: string;
    dbPassword?: string;
    deploymentPath?: string;
    hostingConfig?: any;
}

export default function HostingManagementPage() {
    const params = useParams();
    const router = useRouter();
    const siteId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [activeTab, setActiveTab] = useState('general');
    const [hostingInfo, setHostingInfo] = useState<HostingInfo | null>(null);
    const [showPasswords, setShowPasswords] = useState(false);
    const [testResult, setTestResult] = useState<any>(null);

    const [formData, setFormData] = useState({
        hostingProvider: 'PLATFORM',
        hostingType: 'SHARED',
        serverIp: '',
        serverHostname: '',
        ftpHost: '',
        ftpPort: 21,
        ftpUsername: '',
        ftpPassword: '',
        dbHost: '',
        dbPort: 3306,
        dbName: '',
        dbUsername: '',
        dbPassword: '',
        deploymentPath: '',
        controlPanelUrl: '',
        controlPanelUser: '',
        controlPanelPass: '',
        sslEnabled: false,
        sslProvider: '',
        backupEnabled: false,
        backupFrequency: 'daily',
        diskQuota: 10,
        bandwidthQuota: 100,
        phpVersion: '8.1',
        webServer: 'nginx',
    });

    useEffect(() => {
        fetchHostingInfo();
    }, [siteId]);

    const fetchHostingInfo = async () => {
        try {
            const response = await adminApi.getHostingInfo(siteId);
            const data = response.data.data;
            setHostingInfo(data);
            setFormData({
                hostingProvider: data.hostingProvider || 'PLATFORM',
                hostingType: data.hostingType || 'SHARED',
                serverIp: data.serverIp || '',
                serverHostname: data.serverHostname || '',
                ftpHost: data.ftpHost || '',
                ftpPort: data.ftpPort || 21,
                ftpUsername: data.ftpUsername || '',
                ftpPassword: data.ftpPassword || '',
                dbHost: data.dbHost || '',
                dbPort: data.dbPort || 3306,
                dbName: data.dbName || '',
                dbUsername: data.dbUsername || '',
                dbPassword: data.dbPassword || '',
                deploymentPath: data.deploymentPath || '',
                controlPanelUrl: data.hostingConfig?.controlPanelUrl || '',
                controlPanelUser: data.hostingConfig?.controlPanelUser || '',
                controlPanelPass: data.hostingConfig?.controlPanelPass || '',
                sslEnabled: data.hostingConfig?.sslEnabled || false,
                sslProvider: data.hostingConfig?.sslProvider || '',
                backupEnabled: data.hostingConfig?.backupEnabled || false,
                backupFrequency: data.hostingConfig?.backupFrequency || 'daily',
                diskQuota: data.hostingConfig?.diskQuota || 10,
                bandwidthQuota: data.hostingConfig?.bandwidthQuota || 100,
                phpVersion: data.hostingConfig?.phpVersion || '8.1',
                webServer: data.hostingConfig?.webServer || 'nginx',
            });
        } catch (error) {
            console.error('Failed to fetch hosting info:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await adminApi.updateHostingInfo(siteId, { ...formData });
            await adminApi.updateHostingConfig(siteId, { ...formData });
            alert('Hosting bilgileri başarıyla güncellendi!');
            fetchHostingInfo();
        } catch (error: any) {
            alert('Hata: ' + (error.response?.data?.message || 'Güncelleme başarısız'));
        } finally {
            setSaving(false);
        }
    };

    const handleTestConnection = async () => {
        setTesting(true);
        setTestResult(null);
        try {
            const response = await adminApi.testHostingConnection(siteId);
            setTestResult(response.data);
        } catch (error: any) {
            setTestResult({ status: 'error', message: error.response?.data?.message || 'Test başarısız' });
        } finally {
            setTesting(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

    return (
        <div className="p-8">
            <div className="mb-8">
                <button onClick={() => router.back()} className="text-gray-600 hover:text-gray-900 mb-4">← Geri</button>
                <h1 className="text-3xl font-bold text-gray-900">Hosting Yönetimi</h1>
                <p className="text-gray-600 mt-2">{hostingInfo?.name} - Hosting bilgilerini yönetin</p>
            </div>

            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    {['general', 'connection', 'resources', 'backup'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                        >
                            {tab === 'general' ? 'Genel' : tab === 'connection' ? 'Bağlantı' : tab === 'resources' ? 'Kaynaklar' : 'Yedekleme'}
                        </button>
                    ))}
                </nav>
            </div>

            {activeTab === 'general' && <GeneralTab formData={formData} setFormData={setFormData} deploymentUrl={hostingInfo?.deploymentUrl} />}
            {activeTab === 'connection' && <ConnectionTab formData={formData} setFormData={setFormData} showPasswords={showPasswords} setShowPasswords={setShowPasswords} handleTestConnection={handleTestConnection} testing={testing} testResult={testResult} />}
            {activeTab === 'resources' && <ResourcesTab formData={formData} setFormData={setFormData} hostingConfig={hostingInfo?.hostingConfig} />}
            {activeTab === 'backup' && <BackupTab formData={formData} setFormData={setFormData} />}

            <div className="flex justify-end space-x-4 mt-8">
                <button onClick={() => router.back()} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">İptal</button>
                <button onClick={handleSave} disabled={saving} className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400">
                    {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
            </div>
        </div>
    );
}
