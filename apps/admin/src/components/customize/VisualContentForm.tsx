'use client';

import React, { useState } from 'react';
import Image from 'next/image';

// Visual Content Form Component
export function VisualContentForm({ initialValues = {}, onSave }: any) {
    const [heroTitle, setHeroTitle] = useState(initialValues?.heroTitle || '');
    const [heroSubtitle, setHeroSubtitle] = useState(initialValues?.heroSubtitle || '');
    const [heroBanner, setHeroBanner] = useState(initialValues?.heroBanner || '');
    const [heroVideo, setHeroVideo] = useState(initialValues?.heroVideo || '');
    const [aboutImage, setAboutImage] = useState(initialValues?.aboutImage || '');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ heroTitle, heroSubtitle, heroBanner, heroVideo, aboutImage });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
                <div className="p-6 bg-purple-50 rounded-[1.5rem] border border-purple-100">
                    <h3 className="text-[10px] font-black text-purple-800 uppercase tracking-widest mb-4">Ana Başlık & Slogan</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Manşet Başlığı (Hero Title)</label>
                            <input
                                type="text"
                                value={heroTitle}
                                onChange={(e) => setHeroTitle(e.target.value)}
                                className="w-full h-12 bg-white border border-gray-100 rounded-xl px-4 font-bold text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                                placeholder="Site ana başlığı..."
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Alt Slogan (Hero Subtitle)</label>
                            <input
                                type="text"
                                value={heroSubtitle}
                                onChange={(e) => setHeroSubtitle(e.target.value)}
                                className="w-full h-12 bg-white border border-gray-100 rounded-xl px-4 font-bold text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                                placeholder="Site alt başlığı veya slognanı..."
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                        Giriş Görseli (Hero Banner URL)
                    </label>
                    <input
                        type="url"
                        value={heroBanner}
                        onChange={(e) => setHeroBanner(e.target.value)}
                        className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl px-6 font-bold text-sm focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none transition-all"
                        placeholder="https://example.com/banner.jpg"
                    />
                    {heroBanner && (
                        <div className="mt-4 aspect-video relative rounded-[2rem] overflow-hidden border-4 border-gray-50 shadow-xl shadow-gray-200 bg-gray-100">
                            <Image src={heroBanner} alt="Hero banner preview" fill className="object-cover" unoptimized />
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                        Video Arka Plan (Hero Video URL)
                    </label>
                    <input
                        type="url"
                        value={heroVideo}
                        onChange={(e) => setHeroVideo(e.target.value)}
                        className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl px-6 font-bold text-sm focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none transition-all"
                        placeholder="https://youtube.com/embed/..."
                    />
                </div>

                <div className="space-y-4">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                        Hakkımızda Görseli (About Image URL)
                    </label>
                    <input
                        type="url"
                        value={aboutImage}
                        onChange={(e) => setAboutImage(e.target.value)}
                        className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl px-6 font-bold text-sm focus:ring-2 focus:ring-purple-500 focus:bg-white outline-none transition-all"
                        placeholder="https://example.com/about.jpg"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full h-14 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-black disabled:opacity-50 transition-all shadow-xl shadow-gray-200"
            >
                {isLoading ? 'Kaydediliyor...' : 'Görselleri ve Metinleri Onayla'}
            </button>
        </form>
    );
}
