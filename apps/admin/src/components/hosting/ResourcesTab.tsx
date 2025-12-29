import React from 'react';

interface ResourcesTabProps {
    formData: any;
    setFormData: (data: any) => void;
    hostingConfig?: any;
}

export const ResourcesTab: React.FC<ResourcesTabProps> = ({ formData, setFormData, hostingConfig }) => (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
        <h2 className="text-xl font-semibold mb-4">Kaynak Kullanımı</h2>
        <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Disk Kotası (GB)</label>
                <input type="number" value={formData.diskQuota} onChange={(e) => setFormData({ ...formData, diskQuota: parseFloat(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                <p className="text-sm text-gray-500 mt-1">Kullanılan: {hostingConfig?.diskUsed || 0} GB</p>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bandwidth Kotası (GB/ay)</label>
                <input type="number" value={formData.bandwidthQuota} onChange={(e) => setFormData({ ...formData, bandwidthQuota: parseFloat(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                <p className="text-sm text-gray-500 mt-1">Kullanılan: {hostingConfig?.bandwidthUsed || 0} GB</p>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">PHP Version</label>
                <select value={formData.phpVersion} onChange={(e) => setFormData({ ...formData, phpVersion: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                    <option value="7.4">PHP 7.4</option>
                    <option value="8.0">PHP 8.0</option>
                    <option value="8.1">PHP 8.1</option>
                    <option value="8.2">PHP 8.2</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Web Server</label>
                <select value={formData.webServer} onChange={(e) => setFormData({ ...formData, webServer: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                    <option value="nginx">Nginx</option>
                    <option value="apache">Apache</option>
                    <option value="litespeed">LiteSpeed</option>
                </select>
            </div>
        </div>
    </div>
);
