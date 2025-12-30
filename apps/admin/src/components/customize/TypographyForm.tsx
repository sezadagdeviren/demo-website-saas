'use client';

import React, { useState, useEffect } from 'react';

// Typography Form Component
export function TypographyForm({ initialValues = {}, onSave }: any) {
    const [fontSerif, setFontSerif] = useState(initialValues?.fontSerif || 'Newsreader');
    const [fontPrimary, setFontPrimary] = useState(initialValues?.fontPrimary || 'Geist Sans');
    const [isLoading, setIsLoading] = useState(false);

    const serifFonts = [
        'Newsreader', 'Playfair Display', 'Lora', 'Merriweather', 'Georgia', 'PT Serif'
    ];

    const sansFonts = [
        'Geist Sans', 'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Arial'
    ];

    useEffect(() => {
        // Load fonts for preview
        const uniqueFonts = Array.from(new Set([fontSerif, fontPrimary]));
        const linkId = 'fonts-preview-loader';
        let link = document.getElementById(linkId) as HTMLLinkElement;

        if (!link) {
            link = document.createElement('link');
            link.id = linkId;
            link.rel = 'stylesheet';
            document.head.appendChild(link);
        }

        link.href = `https://fonts.googleapis.com/css2?family=${uniqueFonts.map(f => f.replace(/ /g, '+')).join('&family=')}&display=swap`;
    }, [fontSerif, fontPrimary]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ fontPrimary, fontSerif });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-purple-50 border border-purple-100 rounded-[1.5rem] p-6 mb-4">
                <p className="text-xs font-bold text-purple-800 uppercase tracking-widest leading-loose">
                    Tipografi Sistemi • Google Fonts Altyapısı
                </p>
                <p className="text-xs text-purple-600 mt-1">
                    Seçtiğiniz fontlar sitenizin tüm başlıklarına ve içeriklerine otomatik olarak uygulanır.
                </p>
            </div>

            <div className="space-y-4">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Başlık Yazı Tipi (Serif Font)
                </label>
                <select
                    value={fontSerif}
                    onChange={(e) => setFontSerif(e.target.value)}
                    className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl px-6 font-bold text-sm focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none transition-all"
                >
                    {serifFonts.map((font) => (
                        <option key={font} value={font}>
                            {font}
                        </option>
                    ))}
                </select>
                <div className="p-8 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                    <p className="text-3xl font-bold tracking-tight text-gray-900" style={{ fontFamily: fontSerif }}>
                        Haberin en doğru adresi.
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    İçerik Yazı Tipi (Sans Font)
                </label>
                <select
                    value={fontPrimary}
                    onChange={(e) => setFontPrimary(e.target.value)}
                    className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl px-6 font-bold text-sm focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none transition-all"
                >
                    {sansFonts.map((font) => (
                        <option key={font} value={font}>
                            {font}
                        </option>
                    ))}
                </select>
                <div className="p-8 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                    <p className="text-sm leading-relaxed text-gray-600" style={{ fontFamily: fontPrimary }}>
                        Haber platformumuz, en son gelişmeleri en hızlı ve tarafsız şekilde sizlere sunar. Minimalist tasarım ve okuma kolaylığı önceliğimizdir.
                    </p>
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full h-14 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-black disabled:opacity-50 transition-all shadow-xl shadow-gray-200"
            >
                {isLoading ? 'Kaydediliyor...' : 'Yazı Tiplerini Onayla'}
            </button>
        </form>
    );
}
