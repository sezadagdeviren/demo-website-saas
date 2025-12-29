import React from 'react';

interface GeneralTabProps {
    formData: any;
    setFormData: (data: any) => void;
    deploymentUrl?: string;
}

export const GeneralTab: React.FC<GeneralTabProps> = ({ formData, setFormData, deploymentUrl }) => (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
        <h2 className="text-xl font-semibold mb-4">Hosting Bilgileri</h2>
        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hosting Sağlayıcı</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Hosting Türü</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Deployment URL</label>
                <input type="text" value={deploymentUrl || ''} disabled className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Server IP</label>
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
);
