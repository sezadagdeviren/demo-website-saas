import { Phone } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface ContactSettingsProps {
    settings: any;
    setSettings: (settings: any) => void;
}

export function ContactSettings({ settings, setSettings }: ContactSettingsProps) {
    return (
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
    );
}
