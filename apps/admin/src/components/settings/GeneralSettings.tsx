import Image from 'next/image';
import { Globe, ImageIcon, Shield } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface GeneralSettingsProps {
    settings: any;
    setSettings: (settings: any) => void;
}

export function GeneralSettings({ settings, setSettings }: GeneralSettingsProps) {
    return (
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
                            <div className="w-10 h-10 border rounded bg-gray-50 flex items-center justify-center overflow-hidden relative">
                                <Image src={settings.logoUrl} alt="Logo Preview" fill className="object-contain" />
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
    );
}
