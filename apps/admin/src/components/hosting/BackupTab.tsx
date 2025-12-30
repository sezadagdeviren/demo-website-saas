import React from 'react';

interface BackupTabProps {
    formData: any;
    setFormData: (data: any) => void;
}

export const BackupTab: React.FC<BackupTabProps> = ({ formData, setFormData }) => (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
        <h2 className="text-xl font-semibold mb-4">Yedekleme Ayarları</h2>
        <div className="space-y-4">
            <div className="flex items-center">
                <input type="checkbox" id="backupEnabled" checked={formData.backupEnabled} onChange={(e) => setFormData({ ...formData, backupEnabled: e.target.checked })} className="mr-2" />
                <label htmlFor="backupEnabled" className="text-sm font-medium text-gray-700">Otomatik yedekleme aktif</label>
            </div>
            {formData.backupEnabled && (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Yedekleme Sıklığı</label>
                        <select value={formData.backupFrequency} onChange={(e) => setFormData({ ...formData, backupFrequency: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                            <option value="daily">Günlük</option>
                            <option value="weekly">Haftalık</option>
                            <option value="monthly">Aylık</option>
                        </select>
                    </div>
                </div>
            )}
            <div className="flex items-center">
                <input type="checkbox" id="sslEnabled" checked={formData.sslEnabled} onChange={(e) => setFormData({ ...formData, sslEnabled: e.target.checked })} className="mr-2" />
                <label htmlFor="sslEnabled" className="text-sm font-medium text-gray-700">SSL aktif</label>
            </div>
            {formData.sslEnabled && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">SSL Sağlayıcı</label>
                    <select value={formData.sslProvider} onChange={(e) => setFormData({ ...formData, sslProvider: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                        <option value="">Seçiniz</option>
                        <option value="letsencrypt">Let&apos;s Encrypt</option>
                        <option value="cloudflare">Cloudflare</option>
                        <option value="custom">Özel</option>
                    </select>
                </div>
            )}
        </div>
    </div>
);
