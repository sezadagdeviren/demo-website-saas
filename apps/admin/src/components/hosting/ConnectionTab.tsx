import React from 'react';

interface ConnectionTabProps {
    formData: any;
    setFormData: (data: any) => void;
    showPasswords: boolean;
    setShowPasswords: (show: boolean) => void;
    handleTestConnection: () => void;
    testing: boolean;
    testResult: any;
}

export const ConnectionTab: React.FC<ConnectionTabProps> = ({
    formData, setFormData, showPasswords, setShowPasswords, handleTestConnection, testing, testResult
}) => (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
        <div>
            <h2 className="text-xl font-semibold mb-4">Control Panel</h2>
            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Control Panel URL</label>
                    <input type="url" value={formData.controlPanelUrl} onChange={(e) => setFormData({ ...formData, controlPanelUrl: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kullanıcı Adı</label>
                    <input type="text" value={formData.controlPanelUser} onChange={(e) => setFormData({ ...formData, controlPanelUser: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Şifre</label>
                    <input type={showPasswords ? 'text' : 'password'} value={formData.controlPanelPass} onChange={(e) => setFormData({ ...formData, controlPanelPass: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
            </div>
        </div>

        <div>
            <h2 className="text-xl font-semibold mb-4">FTP Bilgileri</h2>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">FTP Host</label>
                    <input type="text" value={formData.ftpHost} onChange={(e) => setFormData({ ...formData, ftpHost: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Port</label>
                    <input type="number" value={formData.ftpPort} onChange={(e) => setFormData({ ...formData, ftpPort: parseInt(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kullanıcı Adı</label>
                    <input type="text" value={formData.ftpUsername} onChange={(e) => setFormData({ ...formData, ftpUsername: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Şifre</label>
                    <input type={showPasswords ? 'text' : 'password'} value={formData.ftpPassword} onChange={(e) => setFormData({ ...formData, ftpPassword: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
            </div>
        </div>

        <div>
            <h2 className="text-xl font-semibold mb-4">Database</h2>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Host</label>
                    <input type="text" value={formData.dbHost} onChange={(e) => setFormData({ ...formData, dbHost: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Port</label>
                    <input type="number" value={formData.dbPort} onChange={(e) => setFormData({ ...formData, dbPort: parseInt(e.target.value) })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Database Name</label>
                    <input type="text" value={formData.dbName} onChange={(e) => setFormData({ ...formData, dbName: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kullanıcı Adı</label>
                    <input type="text" value={formData.dbUsername} onChange={(e) => setFormData({ ...formData, dbUsername: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Şifre</label>
                    <input type={showPasswords ? 'text' : 'password'} value={formData.dbPassword} onChange={(e) => setFormData({ ...formData, dbPassword: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" />
                </div>
            </div>
        </div>

        <div className="flex items-center">
            <input type="checkbox" id="showPasswords" checked={showPasswords} onChange={(e) => setShowPasswords(e.target.checked)} className="mr-2" />
            <label htmlFor="showPasswords" className="text-sm text-gray-700">Şifreleri göster</label>
        </div>

        <div>
            <button onClick={handleTestConnection} disabled={testing} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400">
                {testing ? 'Test Ediliyor...' : 'Bağlantıyı Test Et'}
            </button>

            {testResult && (
                <div className={`mt-4 p-4 rounded-lg ${testResult.status === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <p className={`font-medium ${testResult.status === 'success' ? 'text-green-800' : 'text-red-800'}`}>{testResult.message}</p>
                    {testResult.data && (
                        <ul className="mt-2 text-sm">
                            {testResult.data.ftp !== undefined && <li>FTP: {testResult.data.ftp ? '✅ Başarılı' : '❌ Başarısız'}</li>}
                            {testResult.data.database !== undefined && <li>Database: {testResult.data.database ? '✅ Başarılı' : '❌ Başarısız'}</li>}
                            {testResult.data.controlPanel !== undefined && <li>Control Panel: {testResult.data.controlPanel ? '✅ Başarılı' : '❌ Başarısız'}</li>}
                        </ul>
                    )}
                </div>
            )}
        </div>
    </div>
);
