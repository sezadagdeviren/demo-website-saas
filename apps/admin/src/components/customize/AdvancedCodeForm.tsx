'use client';

import React, { useState } from 'react';
import { Settings } from 'lucide-react';

// Advanced Code Form
export function AdvancedCodeForm({ initialValues = {}, onSave }: any) {
    const [customCSS, setCustomCSS] = useState(initialValues?.customCSS || '');
    const [customJS, setCustomJS] = useState(initialValues?.customJS || '');
    const [headScripts, setHeadScripts] = useState(initialValues?.headScripts?.join('\n') || '');
    const [bodyScripts, setBodyScripts] = useState(initialValues?.bodyScripts?.join('\n') || '');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({
                customCSS,
                customJS,
                headScripts: headScripts ? [headScripts] : [],
                bodyScripts: bodyScripts ? [bodyScripts] : []
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <div className="flex gap-3">
                    <Settings className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <p className="text-sm text-yellow-800">
                        <strong>Dikkat:</strong> Custom CSS ve JS eklemek sitenizin görünümünü ve çalışmasını bozabilir. Sadece teknik bilginiz varsa kullanın.
                    </p>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-mono">
                    Custom CSS
                </label>
                <textarea
                    value={customCSS}
                    onChange={(e) => setCustomCSS(e.target.value)}
                    rows={12}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs bg-gray-900 text-green-400"
                    placeholder="/* Siteniz için özel CSS kodları */"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-mono text-indigo-600">
                    Custom JavaScript
                </label>
                <textarea
                    value={customJS}
                    onChange={(e) => setCustomJS(e.target.value)}
                    rows={8}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs bg-gray-900 text-blue-400"
                    placeholder="// Siteniz için özel JS kodları"
                />
            </div>

            <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2 font-mono text-red-600">
                    &lt;head&gt; Scripts (HTML)
                </label>
                <textarea
                    value={headScripts}
                    onChange={(e) => setHeadScripts(e.target.value)}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs bg-gray-800 text-gray-300"
                    placeholder="<!-- Custom <head> scripts -->"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-mono text-green-600">
                    &lt;body&gt; Scripts (HTML)
                </label>
                <textarea
                    value={bodyScripts}
                    onChange={(e) => setBodyScripts(e.target.value)}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs bg-gray-800 text-gray-300"
                    placeholder="<!-- Custom <body> scripts -->"
                />
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-black disabled:opacity-50 transition-colors font-semibold"
            >
                {isLoading ? 'Kaydediliyor...' : 'Gelişmiş Kodları Kaydet'}
            </button>
        </form>
    );
}
