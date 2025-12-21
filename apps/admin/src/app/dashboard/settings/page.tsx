'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Database, Shield, Bell, Globe, Mail, Info } from 'lucide-react';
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
        smtpSettings: {}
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
                setSettings(response.data.data);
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
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                <p className="mt-2 text-gray-600">
                    Manage platform settings and configurations
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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

                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="platformName">Platform Name</Label>
                                    <Input
                                        id="platformName"
                                        value={settings.platformName}
                                        onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="supportEmail">Support Email</Label>
                                    <Input
                                        id="supportEmail"
                                        type="email"
                                        value={settings.supportEmail}
                                        onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                                        className="mt-1"
                                    />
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

                            <div className="pt-4 border-t border-gray-100">
                                <div className="flex items-center gap-2 mb-4">
                                    <Mail className="h-4 w-4 text-gray-400" />
                                    <h3 className="text-sm font-medium text-gray-900">SMTP Server Configuration (Email)</h3>
                                </div>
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
                                        />
                                    </div>
                                </div>
                            </div>

                            <Button type="submit" disabled={saving} className="w-full bg-purple-600 hover:bg-purple-700">
                                {saving ? 'Saving...' : 'Save All Settings'}
                            </Button>
                        </form>
                    </div>

                    {/* Database Settings */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Database className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">Database</h2>
                                <p className="text-sm text-gray-500">Database connection and backups</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Connection Status</p>
                                        <p className="text-xs text-gray-500">PostgreSQL</p>
                                    </div>
                                </div>
                                <span className="text-green-600 text-sm font-medium">Connected</span>
                            </div>

                            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                Create Backup
                            </button>
                        </div>
                    </div>

                    {/* Security Settings */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                <Shield className="h-5 w-5 text-red-600" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">Security</h2>
                                <p className="text-sm text-gray-500">Authentication and access control</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Two-Factor Authentication</p>
                                    <p className="text-xs text-gray-500">Extra security for admin accounts</p>
                                </div>
                                <div className="relative inline-block w-12 h-6">
                                    <input type="checkbox" className="sr-only peer" />
                                    <div className="w-12 h-6 bg-gray-200 rounded-full peer peer-checked:bg-purple-600 transition-colors"></div>
                                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-6"></div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Session Timeout</p>
                                    <p className="text-xs text-gray-500">Auto logout after inactivity</p>
                                </div>
                                <select className="px-3 py-1 border border-gray-300 rounded-md text-sm">
                                    <option>30 minutes</option>
                                    <option>1 hour</option>
                                    <option>2 hours</option>
                                    <option>1 day</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Info Sidebar */}
                <div className="space-y-6">
                    {/* System Info */}
                    <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl p-6 text-white">
                        <h3 className="text-lg font-semibold mb-4">System Information</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-purple-100">Version</span>
                                <span className="font-semibold">1.0.0</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-purple-100">Environment</span>
                                <span className="font-semibold">Development</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-purple-100">Uptime</span>
                                <span className="font-semibold">99.9%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-purple-100">Last Backup</span>
                                <span className="font-semibold">2 hours ago</span>
                            </div>
                        </div>
                    </div>

                    {/* Notifications */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Bell className="h-5 w-5 text-purple-600" />
                            <h3 className="font-semibold text-gray-900">Notifications</h3>
                        </div>
                        <div className="space-y-3">
                            <div className="text-sm p-3 bg-blue-50 rounded-lg">
                                <p className="font-medium text-blue-900">System Update Available</p>
                                <p className="text-blue-600 text-xs mt-1">Version 1.1.0 is ready</p>
                            </div>
                            <div className="text-sm p-3 bg-green-50 rounded-lg">
                                <p className="font-medium text-green-900">Backup Completed</p>
                                <p className="text-green-600 text-xs mt-1">All data backed up</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
