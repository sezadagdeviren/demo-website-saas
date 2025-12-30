'use client';

import React, { useState } from 'react';

// Block Management Form Component
export function BlockManagementForm({ initialValues = {}, onSave, templateId, onEditBlock }: any) {
    const getBlocksByTemplate = (tid: string) => {
        return [
            { id: 'hero', order: 1, visible: true, name: 'Hero Section' },
            { id: 'about', order: 2, visible: true, name: 'About Section' },
            { id: 'services', order: 3, visible: true, name: 'Services Section' },
            { id: 'portfolio', order: 4, visible: true, name: 'Portfolio Section' },
            { id: 'testimonials', order: 5, visible: true, name: 'Testimonials' },
            { id: 'contact', order: 6, visible: true, name: 'Contact Section' },
        ];
    };

    const [blocks, setBlocks] = useState(() => (initialValues?.blocks || getBlocksByTemplate(templateId)));
    const [isLoading, setIsLoading] = useState(false);

    const toggleVisibility = (id: string) => {
        setBlocks(blocks.map((block: any) =>
            block.id === id ? { ...block, visible: !block.visible } : block
        ));
    };

    const moveUp = (index: number) => {
        if (index === 0) return;
        const newBlocks = [...blocks];
        [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
        newBlocks.forEach((block, idx) => block.order = idx + 1);
        setBlocks(newBlocks);
    };

    const moveDown = (index: number) => {
        if (index === blocks.length - 1) return;
        const newBlocks = [...blocks];
        [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];
        newBlocks.forEach((block, idx) => block.order = idx + 1);
        setBlocks(newBlocks);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave({ blocks });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
                {blocks.map((block: any, index: number) => (
                    <div
                        key={block.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                        <div className="flex items-center gap-4">
                            <div className="flex flex-col gap-1">
                                <button
                                    type="button"
                                    onClick={() => moveUp(index)}
                                    disabled={index === 0}
                                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                                >
                                    ↑
                                </button>
                                <button
                                    type="button"
                                    onClick={() => moveDown(index)}
                                    disabled={index === blocks.length - 1}
                                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                                >
                                    ↓
                                </button>
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">{block.name}</p>
                                <p className="text-sm text-gray-500">Order: {block.order}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => toggleVisibility(block.id)}
                                className={`p-2 rounded-lg transition-colors ${block.visible ? 'text-green-600 bg-green-50' : 'text-gray-400 bg-gray-100'}`}
                                title={block.visible ? 'Gizle' : 'Göster'}
                            >
                                {block.visible ? '👁️' : '🕶️'}
                            </button>
                            <button
                                type="button"
                                onClick={() => onEditBlock(block.id, block.name)}
                                className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                                title="İçeriği Düzenle"
                            >
                                ✏️
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? 'Saving...' : 'Save Block Order'}
            </button>
        </form>
    );
}
