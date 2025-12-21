'use client';

import React, { useState, useEffect } from 'react';

// Typography Form Component
export function TypographyForm({ initialValues = {}, onSave }: any) {
    const [headingFont, setHeadingFont] = useState(initialValues.headingFont || 'Inter');
    const [bodyFont, setBodyFont] = useState(initialValues.bodyFont || 'Inter');
    const [baseSize, setBaseSize] = useState(initialValues.baseSize || 16);
    const [isLoading, setIsLoading] = useState(false);

    const fonts = [
        'Inter', 'Roboto', 'Montserrat', 'Playfair Display', 'Open Sans', 'Lato', 'Poppins',
        'Oswald', 'Raleway', 'Merriweather', 'Nunito', 'Ubuntu', 'Prompt', 'Kanit'
    ];

    useEffect(() => {
        // Load fonts for preview
        const uniqueFonts = Array.from(new Set([headingFont, bodyFont]));
        const linkId = 'fonts-preview-loader';
        let link = document.getElementById(linkId) as HTMLLinkElement;

        if (!link) {
            link = document.createElement('link');
            link.id = linkId;
            link.rel = 'stylesheet';
            document.head.appendChild(link);
        }

        link.href = `https://fonts.googleapis.com/css2?family=${uniqueFonts.map(f => f.replace(/ /g, '+')).join('&family=')}&display=swap`;
    }, [headingFont, bodyFont]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ headingFont, bodyFont, baseSize });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                    Sistem Google Fonts üzerinden otomatik yükleme yapar. İstediğiniz fontu seçebilirsiniz.
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Heading Font (Başlık Yazı Tipi)
                </label>
                <select
                    value={headingFont}
                    onChange={(e) => setHeadingFont(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    {fonts.map((font) => (
                        <option key={font} value={font}>
                            {font}
                        </option>
                    ))}
                </select>
                <div className="mt-4 p-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <p className="text-3xl font-bold" style={{ fontFamily: headingFont }}>
                        The quick brown fox jumps over the lazy dog
                    </p>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Body Font (İçerik Yazı Tipi)
                </label>
                <select
                    value={bodyFont}
                    onChange={(e) => setBodyFont(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    {fonts.map((font) => (
                        <option key={font} value={font}>
                            {font}
                        </option>
                    ))}
                </select>
                <div className="mt-4 p-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <p className="text-base leading-relaxed" style={{ fontFamily: bodyFont }}>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                    </p>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base Font Size (Temel Yazı Boyutu: {baseSize}px)
                </label>
                <input
                    type="range"
                    min="12"
                    max="20"
                    step="1"
                    value={baseSize}
                    onChange={(e) => setBaseSize(parseInt(e.target.value))}
                    className="w-full"
                />
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-semibold"
            >
                {isLoading ? 'Kaydediliyor...' : 'Tipografi Ayarlarını Kaydet'}
            </button>
        </form>
    );
}
