import { Mail } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface SMTPSettingsProps {
    settings: any;
    setSettings: (settings: any) => void;
}

export function SMTPSettings({ settings, setSettings }: SMTPSettingsProps) {
    return (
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
    );
}
