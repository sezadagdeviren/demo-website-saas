'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Database, Shield, Bell, Globe, Mail, Phone, MapPin, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { adminApi } from '@/lib/api-client';

export default function SettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState<any>({
        platformName: '',
        supportEmail: '',
        maintenanceMode: false,
        logoUrl: '',
        smtpSettings: {
            host: '',
            port: 587,
            user: '',
            pass: '',
            from: ''
        },
        contactSettings: {
            phone: '',
            address: '',
            socialLinks: {}
        }
    });

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchSettings();
    }, [router]);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await adminApi.getSettings();
            if (response.data.status === 'success') {
                const data = response.data.data;
                setSettings({
                    ...settings,
                    ...data,
                    smtpSettings: data.smtpSettings || settings.smtpSettings,
                    contactSettings: data.contactSettings || settings.contactSettings
                });
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const response = await adminApi.updateSettings(settings);
            if (response.data.status === 'success') {
                alert('Settings saved successfully!');
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Failed to save settings');
        } finally {
            setSaving(false);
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
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="mt-2 text-gray-600">
                        Manage platform settings and configurations
                    </p>
                </div>
                <Button
                    onClick={fetchSettings}
                    variant="outline"
                    className="flex items-center gap-2"
                    disabled={loading}
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Settings Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* General Settings */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <Globe className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">General Settings</h2>
                                <p className="text-sm text-gray-500">Platform-wide configurations</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="platformName">Platform Name</Label>
                                    <Input
                                        id="platformName"
                                        value={settings.platformName}
                                        onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                                        className="mt-1"
                                        placeholder="e.g. My SaaS Platform"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="supportEmail">Support Email</Label>
                                    <Input
                                        id="supportEmail"
                                        type="email"
                                        value={settings.supportEmail || ''}
                                        onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                                        className="mt-1"
                                        placeholder="support@example.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="logoUrl">Logo URL</Label>
                                <div className="flex gap-2 mt-1">
                                    <div className="relative flex-1">
                                        <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="logoUrl"
                                            value={settings.logoUrl || ''}
                                            onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                                            className="pl-10"
                                            placeholder="https://example.com/logo.png"
                                        />
                                    </div>
                                    {settings.logoUrl && (
                                        <div className="w-10 h-10 border rounded bg-gray-50 flex items-center justify-center overflow-hidden">
                                            <img src={settings.logoUrl} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                                            <Shield className="h-5 w-5 text-yellow-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">Maintenance Mode</p>
                                            <p className="text-xs text-gray-500">Only Super Admins can access the platform</p>
                                        </div>
                                    </div>
                                    <div className="relative inline-block w-12 h-6">
                                        <input
                                            type="checkbox"
                                            checked={settings.maintenanceMode}
                                            onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-12 h-6 bg-gray-200 rounded-full peer peer-checked:bg-yellow-600 transition-colors cursor-pointer"></div>
                                        <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Settings */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Phone className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">Contact Information</h2>
                                <p className="text-sm text-gray-500">Public contact details</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        value={settings.contactSettings?.phone || ''}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            contactSettings: { ...settings.contactSettings, phone: e.target.value }
                                        })}
                                        className="mt-1"
                                        placeholder="+1 234 567 890"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="address">Address</Label>
                                    <Input
                                        id="address"
                                        value={settings.contactSettings?.address || ''}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            contactSettings: { ...settings.contactSettings, address: e.target.value }
                                        })}
                                        className="mt-1"
                                        placeholder="123 Street, City, Country"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SMTP Settings */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <Mail className="h-5 w-5 text-orange-600" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">Email (SMTP) Settings</h2>
                                <p className="text-sm text-gray-500">Configuration for system emails</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="md:col-span-2">
                                    <Label htmlFor="smtpHost">Host</Label>
                                    <Input
                                        id="smtpHost"
                                        value={settings.smtpSettings?.host || ''}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            smtpSettings: { ...settings.smtpSettings, host: e.target.value }
                                        })}
                                        className="mt-1"
                                        placeholder="smtp.example.com"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="smtpPort">Port</Label>
                                    <Input
                                        id="smtpPort"
                                        type="number"
                                        value={settings.smtpSettings?.port || ''}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            smtpSettings: { ...settings.smtpSettings, port: parseInt(e.target.value) }
                                        })}
                                        className="mt-1"
                                        placeholder="587"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="smtpUser">Username</Label>
                                    <Input
                                        id="smtpUser"
                                        value={settings.smtpSettings?.user || ''}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            smtpSettings: { ...settings.smtpSettings, user: e.target.value }
                                        })}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="smtpPass">Password</Label>
                                    <Input
                                        id="smtpPass"
                                        type="password"
                                        value={settings.smtpSettings?.pass || ''}
                                        onChange={(e) => setSettings({
                                            ...settings,
                                            smtpSettings: { ...settings.smtpSettings, pass: e.target.value }
                                        })}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={fetchSettings}>Discard Changes</Button>
                        <Button type="submit" disabled={saving} className="bg-purple-600 hover:bg-purple-700 min-w-[120px]">
                            {saving ? 'Saving...' : 'Save Settings'}
                        </Button>
                    </div>
                </div>

                {/* Quick Info Sidebar */}
                <div className="space-y-6">
                    {/* System Status */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <Database className="h-5 w-5 text-blue-600" />
                            <h3 className="font-semibold text-gray-900">System Status</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm font-medium text-gray-900">Database</span>
                                </div>
                                <span className="text-green-600 text-xs font-bold uppercase">Online</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm font-medium text-gray-900">API Server</span>
                                </div>
                                <span className="text-green-600 text-xs font-bold uppercase">Online</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl p-6 text-white shadow-lg">
                        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <Button className="w-full bg-white/20 hover:bg-white/30 border-none text-white justify-start gap-2">
                                <RefreshCw className="h-4 w-4" />
                                Clear System Cache
                            </Button>
                            <Button className="w-full bg-white/20 hover:bg-white/30 border-none text-white justify-start gap-2">
                                <Save className="h-4 w-4" />
                                Download DB Backup
                            </Button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
