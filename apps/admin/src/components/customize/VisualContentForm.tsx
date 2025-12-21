'use client';

import React, { useState } from 'react';

// Visual Content Form Component
export function VisualContentForm({ initialValues = {}, onSave }: any) {
    const [heroBanner, setHeroBanner] = useState(initialValues.heroBanner || '');
    const [heroVideo, setHeroVideo] = useState(initialValues.heroVideo || '');
    const [aboutImage, setAboutImage] = useState(initialValues.aboutImage || '');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ heroBanner, heroVideo, aboutImage });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hero Banner URL
                </label>
                <input
                    type="url"
                    value={heroBanner}
                    onChange={(e) => setHeroBanner(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/banner.jpg"
                />
                {heroBanner && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                        <img src={heroBanner} alt="Hero banner preview" className="w-full max-h-48 object-cover rounded" />
                    </div>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hero Video URL (YouTube/Vimeo)
                </label>
                <input
                    type="url"
                    value={heroVideo}
                    onChange={(e) => setHeroVideo(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://youtube.com/embed/..."
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    About Section Image URL
                </label>
                <input
                    type="url"
                    value={aboutImage}
                    onChange={(e) => setAboutImage(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/about.jpg"
                />
                {aboutImage && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                        <img src={aboutImage} alt="About image preview" className="w-full max-h-48 object-cover rounded" />
                    </div>
                )}
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
        </form>
    );
}
