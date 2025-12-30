'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { HexColorPicker } from 'react-colorful';

interface BrandSettingsFormProps {
    initialValues?: {
        primaryColor?: string;
        secondaryColor?: string;
        logo?: string;
        favicon?: string;
    };
    onSave: (values: any) => Promise<void>;
}

export function BrandSettingsForm({ initialValues = {}, onSave }: BrandSettingsFormProps) {
    const [primaryColor, setPrimaryColor] = useState(initialValues?.primaryColor || '#3b82f6');
    const [secondaryColor, setSecondaryColor] = useState(initialValues?.secondaryColor || '#10b981');
    const [logo, setLogo] = useState(initialValues?.logo || '');
    const [favicon, setFavicon] = useState(initialValues?.favicon || '');
    const [showPrimaryPicker, setShowPrimaryPicker] = useState(false);
    const [showSecondaryPicker, setShowSecondaryPicker] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({
                primaryColor,
                secondaryColor,
                logo,
                favicon,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Brand Identity</h3>

                {/* Primary Color */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Primary Color
                    </label>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <div
                                className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer hover:border-gray-400 transition-colors"
                                style={{ backgroundColor: primaryColor }}
                                onClick={() => setShowPrimaryPicker(!showPrimaryPicker)}
                            />
                            {showPrimaryPicker && (
                                <div className="absolute z-10 mt-2">
                                    <div
                                        className="fixed inset-0"
                                        onClick={() => setShowPrimaryPicker(false)}
                                    />
                                    <HexColorPicker color={primaryColor} onChange={setPrimaryColor} />
                                </div>
                            )}
                        </div>
                        <input
                            type="text"
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="#3b82f6"
                        />
                    </div>
                </div>

                {/* Secondary Color */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Secondary Color
                    </label>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <div
                                className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer hover:border-gray-400 transition-colors"
                                style={{ backgroundColor: secondaryColor }}
                                onClick={() => setShowSecondaryPicker(!showSecondaryPicker)}
                            />
                            {showSecondaryPicker && (
                                <div className="absolute z-10 mt-2">
                                    <div
                                        className="fixed inset-0"
                                        onClick={() => setShowSecondaryPicker(false)}
                                    />
                                    <HexColorPicker color={secondaryColor} onChange={setSecondaryColor} />
                                </div>
                            )}
                        </div>
                        <input
                            type="text"
                            value={secondaryColor}
                            onChange={(e) => setSecondaryColor(e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="#10b981"
                        />
                    </div>
                </div>

                {/* Logo URL */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Logo URL
                    </label>
                    <input
                        type="url"
                        value={logo}
                        onChange={(e) => setLogo(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="https://example.com/logo.png"
                    />
                    {logo && (
                        <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-2">Preview:</p>
                            <Image src={logo} alt="Logo preview" width={200} height={60} className="max-h-20 object-contain" unoptimized />
                        </div>
                    )}
                    <p className="mt-2 text-sm text-gray-500">
                        Recommended size: 200x60px (transparent background)
                    </p>
                </div>

                {/* Favicon URL */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Favicon URL
                    </label>
                    <input
                        type="url"
                        value={favicon}
                        onChange={(e) => setFavicon(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="https://example.com/favicon.ico"
                    />
                    {favicon && (
                        <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600 mb-2">Preview:</p>
                            <Image src={favicon} alt="Favicon preview" width={32} height={32} className="w-8 h-8 object-contain" unoptimized />
                        </div>
                    )}
                    <p className="mt-2 text-sm text-gray-500">
                        Recommended size: 32x32px or 64x64px (.ico or .png)
                    </p>
                </div>

                {/* Color Preview */}
                <div className="mt-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="text-sm font-medium text-gray-700 mb-4">Live Preview</h4>
                    <div className="space-y-3">
                        <button
                            type="button"
                            className="px-6 py-3 rounded-lg font-medium text-white transition-colors"
                            style={{ backgroundColor: primaryColor }}
                        >
                            Primary Button
                        </button>
                        <button
                            type="button"
                            className="px-6 py-3 rounded-lg font-medium text-white transition-colors"
                            style={{ backgroundColor: secondaryColor }}
                        >
                            Secondary Button
                        </button>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end gap-4">
                <button
                    type="button"
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    onClick={() => {
                        setPrimaryColor(initialValues.primaryColor || '#3b82f6');
                        setSecondaryColor(initialValues.secondaryColor || '#10b981');
                        setLogo(initialValues.logo || '');
                        setFavicon(initialValues.favicon || '');
                    }}
                >
                    Reset
                </button>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </form>
    );
}
