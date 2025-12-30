'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Database, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminApi } from '@/lib/api-client';
import { GeneralSettings } from '@/components/settings/GeneralSettings';
import { ContactSettings } from '@/components/settings/ContactSettings';
import { SMTPSettings } from '@/components/settings/SMTPSettings';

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

    const fetchSettings = useCallback(async () => {
        try {
            setLoading(true);
            const response = await adminApi.getSettings();
            if (response.data.status === 'success') {
                const data = response.data.data;
                setSettings((prev: any) => ({
                    ...prev,
                    ...data,
                    smtpSettings: data.smtpSettings || prev.smtpSettings,
                    contactSettings: data.contactSettings || prev.contactSettings
                }));
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const adminAuth = sessionStorage.getItem('adminAuth');
        if (!adminAuth) {
            router.push('/login');
            return;
        }

        fetchSettings();
    }, [router, fetchSettings]);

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
                <div className="lg:col-span-2 space-y-6">
                    <GeneralSettings settings={settings} setSettings={setSettings} />
                    <ContactSettings settings={settings} setSettings={setSettings} />
                    <SMTPSettings settings={settings} setSettings={setSettings} />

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
                            <Button type="button" className="w-full bg-white/20 hover:bg-white/30 border-none text-white justify-start gap-2">
                                <RefreshCw className="h-4 w-4" />
                                Clear System Cache
                            </Button>
                            <Button type="button" className="w-full bg-white/20 hover:bg-white/30 border-none text-white justify-start gap-2">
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
