'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api-client';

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
    hostingConfig?: {
        controlPanelUrl?: string;
        controlPanelUser?: string;
        controlPanelPass?: string;
        sslEnabled?: boolean;
        sslProvider?: string;
        backupEnabled?: boolean;
        backupFrequency?: string;
        diskQuota?: number;
        diskUsed?: number;
        bandwidthQuota?: number;
        bandwidthUsed?: number;
        phpVersion?: string;
        webServer?: string;
    };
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

    // Form state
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

            // Populate form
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
            // Update hosting info
            await adminApi.updateHostingInfo(siteId, {
                hostingProvider: formData.hostingProvider,
                hostingType: formData.hostingType,
                serverIp: formData.serverIp,
                serverHostname: formData.serverHostname,
                ftpHost: formData.ftpHost,
                ftpPort: formData.ftpPort,
                ftpUsername: formData.ftpUsername,
                ftpPassword: formData.ftpPassword,
                dbHost: formData.dbHost,
                dbPort: formData.dbPort,
                dbName: formData.dbName,
                dbUsername: formData.dbUsername,
                dbPassword: formData.dbPassword,
                deploymentPath: formData.deploymentPath,
            });

            // Update hosting config
            await adminApi.updateHostingConfig(siteId, {
                controlPanelUrl: formData.controlPanelUrl,
                controlPanelUser: formData.controlPanelUser,
                controlPanelPass: formData.controlPanelPass,
                sslEnabled: formData.sslEnabled,
                sslProvider: formData.sslProvider,
                backupEnabled: formData.backupEnabled,
                backupFrequency: formData.backupFrequency,
                diskQuota: formData.diskQuota,
                bandwidthQuota: formData.bandwidthQuota,
                phpVersion: formData.phpVersion,
                webServer: formData.webServer,
            });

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
            setTestResult({
                status: 'error',
                message: error.response?.data?.message || 'Test başarısız',
            });
        } finally {
            setTesting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <div className="mb-8">
                <button
                    onClick={() => router.back()}
                    className="text-gray-600 hover:text-gray-900 mb-4"
                >
                    ← Geri
                </button>
                <h1 className="text-3xl font-bold text-gray-900">Hosting Yönetimi</h1>
                <p className="text-gray-600 mt-2">
                    {hostingInfo?.name} - Hosting bilgilerini yönetin
                </p>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    {['general', 'connection', 'resources', 'backup'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`
                                py-4 px-1 border-b-2 font-medium text-sm
                                ${activeTab === tab
                                    ? 'border-purple-500 text-purple-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }
                            `}
                        >
                            {tab === 'general' && 'Genel Bilgiler'}
                            {tab === 'connection' && 'Bağlantı Bilgileri'}
                            {tab === 'resources' && 'Kaynak Kullanımı'}
                            {tab === 'backup' && 'Yedekleme'}
                        </button>
                    ))}
                </nav>
            </div>

            {/* General Tab */}
            {activeTab === 'general' && (
                <div className="bg-white rounded-lg shadow p-6 space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Hosting Bilgileri</h2>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Hosting Sağlayıcı
                                </label>
                                <select
                                    value={formData.hostingProvider}
                                    onChange={(e) => setFormData({ ...formData, hostingProvider: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="PLATFORM">Platform Hosting</option>
                                    <option value="CPANEL">cPanel</option>
                                    <option value="PLESK">Plesk</option>
                                    <option value="DIRECTADMIN">DirectAdmin</option>
                                    <option value="CUSTOM">Özel</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Hosting Türü
                                </label>
                                <select
                                    value={formData.hostingType}
                                    onChange={(e) => setFormData({ ...formData, hostingType: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="SHARED">Shared</option>
                                    <option value="DEDICATED">Dedicated</option>
                                    <option value="CUSTOM">Custom</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Deployment URL
                                </label>
                                <input
                                    type="text"
                                    value={hostingInfo?.deploymentUrl || ''}
                                    disabled
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Server IP
                                </label>
                                <input
                                    type="text"
                                    value={formData.serverIp}
                                    onChange={(e) => setFormData({ ...formData, serverIp: e.target.value })}
                                    placeholder="192.168.1.100"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Connection Tab */}
            {activeTab === 'connection' && (
                <div className="bg-white rounded-lg shadow p-6 space-y-6">
                    {/* Control Panel */}
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Control Panel</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Control Panel URL
                                </label>
                                <input
                                    type="url"
                                    value={formData.controlPanelUrl}
                                    onChange={(e) => setFormData({ ...formData, controlPanelUrl: e.target.value })}
                                    placeholder="https://cpanel.example.com:2083"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Kullanıcı Adı
                                </label>
                                <input
                                    type="text"
                                    value={formData.controlPanelUser}
                                    onChange={(e) => setFormData({ ...formData, controlPanelUser: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Şifre
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPasswords ? 'text' : 'password'}
                                        value={formData.controlPanelPass}
                                        onChange={(e) => setFormData({ ...formData, controlPanelPass: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* FTP */}
                    <div>
                        <h2 className="text-xl font-semibold mb-4">FTP Bilgileri</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    FTP Host
                                </label>
                                <input
                                    type="text"
                                    value={formData.ftpHost}
                                    onChange={(e) => setFormData({ ...formData, ftpHost: e.target.value })}
                                    placeholder="ftp.example.com"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Port
                                </label>
                                <input
                                    type="number"
                                    value={formData.ftpPort}
                                    onChange={(e) => setFormData({ ...formData, ftpPort: parseInt(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Kullanıcı Adı
                                </label>
                                <input
                                    type="text"
                                    value={formData.ftpUsername}
                                    onChange={(e) => setFormData({ ...formData, ftpUsername: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Şifre
                                </label>
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    value={formData.ftpPassword}
                                    onChange={(e) => setFormData({ ...formData, ftpPassword: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Deployment Path
                                </label>
                                <input
                                    type="text"
                                    value={formData.deploymentPath}
                                    onChange={(e) => setFormData({ ...formData, deploymentPath: e.target.value })}
                                    placeholder="/home/user/public_html"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Database */}
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Database</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Host
                                </label>
                                <input
                                    type="text"
                                    value={formData.dbHost}
                                    onChange={(e) => setFormData({ ...formData, dbHost: e.target.value })}
                                    placeholder="localhost"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Port
                                </label>
                                <input
                                    type="number"
                                    value={formData.dbPort}
                                    onChange={(e) => setFormData({ ...formData, dbPort: parseInt(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Database Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.dbName}
                                    onChange={(e) => setFormData({ ...formData, dbName: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Kullanıcı Adı
                                </label>
                                <input
                                    type="text"
                                    value={formData.dbUsername}
                                    onChange={(e) => setFormData({ ...formData, dbUsername: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Şifre
                                </label>
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    value={formData.dbPassword}
                                    onChange={(e) => setFormData({ ...formData, dbPassword: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Show/Hide Passwords */}
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="showPasswords"
                            checked={showPasswords}
                            onChange={(e) => setShowPasswords(e.target.checked)}
                            className="mr-2"
                        />
                        <label htmlFor="showPasswords" className="text-sm text-gray-700">
                            Şifreleri göster
                        </label>
                    </div>

                    {/* Test Connection */}
                    <div>
                        <button
                            onClick={handleTestConnection}
                            disabled={testing}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                        >
                            {testing ? 'Test Ediliyor...' : 'Bağlantıyı Test Et'}
                        </button>

                        {testResult && (
                            <div className={`mt-4 p-4 rounded-lg ${testResult.status === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                                <p className={`font-medium ${testResult.status === 'success' ? 'text-green-800' : 'text-red-800'}`}>
                                    {testResult.message}
                                </p>
                                {testResult.data && (
                                    <ul className="mt-2 text-sm">
                                        {testResult.data.ftp !== undefined && (
                                            <li>FTP: {testResult.data.ftp ? '✅ Başarılı' : '❌ Başarısız'}</li>
                                        )}
                                        {testResult.data.database !== undefined && (
                                            <li>Database: {testResult.data.database ? '✅ Başarılı' : '❌ Başarısız'}</li>
                                        )}
                                        {testResult.data.controlPanel !== undefined && (
                                            <li>Control Panel: {testResult.data.controlPanel ? '✅ Başarılı' : '❌ Başarısız'}</li>
                                        )}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Resources Tab */}
            {activeTab === 'resources' && (
                <div className="bg-white rounded-lg shadow p-6 space-y-6">
                    <h2 className="text-xl font-semibold mb-4">Kaynak Kullanımı</h2>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Disk Kotası (GB)
                            </label>
                            <input
                                type="number"
                                value={formData.diskQuota}
                                onChange={(e) => setFormData({ ...formData, diskQuota: parseFloat(e.target.value) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                            />
                            <p className="text-sm text-gray-500 mt-1">
                                Kullanılan: {hostingInfo?.hostingConfig?.diskUsed || 0} GB
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bandwidth Kotası (GB/ay)
                            </label>
                            <input
                                type="number"
                                value={formData.bandwidthQuota}
                                onChange={(e) => setFormData({ ...formData, bandwidthQuota: parseFloat(e.target.value) })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                            />
                            <p className="text-sm text-gray-500 mt-1">
                                Kullanılan: {hostingInfo?.hostingConfig?.bandwidthUsed || 0} GB
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                PHP Version
                            </label>
                            <select
                                value={formData.phpVersion}
                                onChange={(e) => setFormData({ ...formData, phpVersion: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                            >
                                <option value="7.4">PHP 7.4</option>
                                <option value="8.0">PHP 8.0</option>
                                <option value="8.1">PHP 8.1</option>
                                <option value="8.2">PHP 8.2</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Web Server
                            </label>
                            <select
                                value={formData.webServer}
                                onChange={(e) => setFormData({ ...formData, webServer: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                            >
                                <option value="nginx">Nginx</option>
                                <option value="apache">Apache</option>
                                <option value="litespeed">LiteSpeed</option>
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {/* Backup Tab */}
            {activeTab === 'backup' && (
                <div className="bg-white rounded-lg shadow p-6 space-y-6">
                    <h2 className="text-xl font-semibold mb-4">Yedekleme Ayarları</h2>

                    <div className="space-y-4">
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="backupEnabled"
                                checked={formData.backupEnabled}
                                onChange={(e) => setFormData({ ...formData, backupEnabled: e.target.checked })}
                                className="mr-2"
                            />
                            <label htmlFor="backupEnabled" className="text-sm font-medium text-gray-700">
                                Otomatik yedekleme aktif
                            </label>
                        </div>

                        {formData.backupEnabled && (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Yedekleme Sıklığı
                                    </label>
                                    <select
                                        value={formData.backupFrequency}
                                        onChange={(e) => setFormData({ ...formData, backupFrequency: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="daily">Günlük</option>
                                        <option value="weekly">Haftalık</option>
                                        <option value="monthly">Aylık</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="sslEnabled"
                                checked={formData.sslEnabled}
                                onChange={(e) => setFormData({ ...formData, sslEnabled: e.target.checked })}
                                className="mr-2"
                            />
                            <label htmlFor="sslEnabled" className="text-sm font-medium text-gray-700">
                                SSL aktif
                            </label>
                        </div>

                        {formData.sslEnabled && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    SSL Sağlayıcı
                                </label>
                                <select
                                    value={formData.sslProvider}
                                    onChange={(e) => setFormData({ ...formData, sslProvider: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="">Seçiniz</option>
                                    <option value="letsencrypt">Let's Encrypt</option>
                                    <option value="cloudflare">Cloudflare</option>
                                    <option value="custom">Özel</option>
                                </select>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 mt-8">
                <button
                    onClick={() => router.back()}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                    İptal
                </button>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
                >
                    {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
            </div>
        </div>
    );
}
