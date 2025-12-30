'use client';

import React, { useState } from 'react';

// Block Content Editor Component
export function BlockContentForm({ blockId, initialValues = {}, onSave, onCancel }: any) {
    const [values, setValues] = useState(initialValues || {});
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (field: string, value: any) => {
        setValues((prev: any) => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await onSave(values);
        } finally {
            setIsLoading(false);
        }
    };

    // Helper to render input based on field type
    const renderField = (key: string, label: string, type: 'text' | 'textarea' | 'url' = 'text') => (
        <div key={key} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            {type === 'textarea' ? (
                <textarea
                    value={values[key] || ''}
                    onChange={(e) => handleChange(key, e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
            ) : (
                <input
                    type={type}
                    value={values[key] || ''}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
            )}
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
            {blockId === 'hero' && (
                <>
                    {renderField('title', 'Başlık')}
                    {renderField('subtitle', 'Alt Başlık')}
                    {renderField('description', 'Açıklama', 'textarea')}
                    {renderField('image', 'Hero Görsel URL', 'url')}
                </>
            )}

            {blockId === 'about' && (
                <>
                    {renderField('title', 'Hakkımda Başlık')}
                    {renderField('description', 'Hakkımda Detay', 'textarea')}
                    {renderField('image', 'Profil Görsel URL', 'url')}
                </>
            )}

            {blockId === 'contact' && (
                <>
                    {renderField('title', 'İletişim Başlığı')}
                    {renderField('email', 'E-posta')}
                    {renderField('phone', 'Telefon')}
                    {renderField('address', 'Adres')}
                </>
            )}

            {blockId === 'services' && (
                <>
                    {renderField('title', 'Servisler Başlığı')}
                    {renderField('subtitle', 'Servisler Alt Başlık')}
                    <div className="space-y-4 border-t pt-4 mt-4">
                        <label className="block text-sm font-bold text-gray-800">Servis Listesi</label>
                        {(values.items || []).map((item: any, idx: number) => (
                            <div key={idx} className="p-3 bg-gray-50 rounded-lg border relative">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const newItems = [...values.items];
                                        newItems.splice(idx, 1);
                                        handleChange('items', newItems);
                                    }}
                                    className="absolute top-2 right-2 text-red-500 text-xs"
                                >
                                    Sil
                                </button>
                                <input
                                    placeholder="Başlık"
                                    value={item.title || ''}
                                    onChange={(e) => {
                                        const newItems = [...values.items];
                                        newItems[idx] = { ...item, title: e.target.value };
                                        handleChange('items', newItems);
                                    }}
                                    className="w-full mb-2 bg-white px-2 py-1 text-sm border rounded"
                                />
                                <textarea
                                    placeholder="Açıklama"
                                    value={item.description || ''}
                                    onChange={(e) => {
                                        const newItems = [...values.items];
                                        newItems[idx] = { ...item, description: e.target.value };
                                        handleChange('items', newItems);
                                    }}
                                    className="w-full bg-white px-2 py-1 text-sm border rounded"
                                />
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => handleChange('items', [...(values.items || []), { title: '', description: '', icon: '✨' }])}
                            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors"
                        >
                            + Yeni Servis Ekle
                        </button>
                    </div>
                </>
            )}

            {blockId === 'projects' && (
                <>
                    {renderField('title', 'Projeler Başlığı')}
                    {renderField('subtitle', 'Projeler Alt Başlık')}
                    <div className="space-y-4 border-t pt-4 mt-4">
                        <label className="block text-sm font-bold text-gray-800">Proje Listesi</label>
                        {(values.items || []).map((item: any, idx: number) => (
                            <div key={idx} className="p-3 bg-gray-50 rounded-lg border relative">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const newItems = [...values.items];
                                        newItems.splice(idx, 1);
                                        handleChange('items', newItems);
                                    }}
                                    className="absolute top-2 right-2 text-red-500 text-xs"
                                >
                                    Sil
                                </button>
                                <input
                                    placeholder="Proje Adı"
                                    value={item.title || ''}
                                    onChange={(e) => {
                                        const newItems = [...values.items];
                                        newItems[idx] = { ...item, title: e.target.value };
                                        handleChange('items', newItems);
                                    }}
                                    className="w-full mb-2 bg-white px-2 py-1 text-sm border rounded"
                                />
                                <input
                                    placeholder="Görsel URL"
                                    value={item.image || ''}
                                    onChange={(e) => {
                                        const newItems = [...values.items];
                                        newItems[idx] = { ...item, image: e.target.value };
                                        handleChange('items', newItems);
                                    }}
                                    className="w-full mb-2 bg-white px-2 py-1 text-sm border rounded"
                                />
                                <input
                                    placeholder="Kategori"
                                    value={item.category || ''}
                                    onChange={(e) => {
                                        const newItems = [...values.items];
                                        newItems[idx] = { ...item, category: e.target.value };
                                        handleChange('items', newItems);
                                    }}
                                    className="w-full bg-white px-2 py-1 text-sm border rounded"
                                />
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => handleChange('items', [...(values.items || []), { title: '', image: '', category: '' }])}
                            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors"
                        >
                            + Yeni Proje Ekle
                        </button>
                    </div>
                </>
            )}

            {/* Default for other blocks */}
            {!['hero', 'about', 'contact', 'services', 'projects'].includes(blockId) && (
                <div className="p-4 bg-gray-50 rounded text-sm text-gray-500 italic">
                    Bu blok tipi için henüz özel düzenleyici hazır değil. JSON formatında düzenlemek ister misiniz?
                    <textarea
                        value={JSON.stringify(values, null, 2)}
                        onChange={(e) => {
                            try {
                                setValues(JSON.parse(e.target.value));
                            } catch (err) { }
                        }}
                        rows={10}
                        className="w-full mt-2 font-mono text-xs p-2 border border-gray-300 rounded"
                    />
                </div>
            )}

            <div className="flex gap-3 mt-6">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                    {isLoading ? 'Kaydediliyor...' : 'Değişiklikleri Uygula'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                    Vazgeç
                </button>
            </div>
        </form>
    );
}
