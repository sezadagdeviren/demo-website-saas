'use client'

import { useState, useCallback } from 'react';

interface ToastProps {
    title: string;
    description?: string;
    variant?: 'default' | 'destructive' | 'success';
    duration?: number;
}

export const useToast = () => {
    const [_, _setToasts] = useState<ToastProps[]>([]);

    const toast = useCallback(({ title, description, variant = 'default', duration: _duration = 3000 }: ToastProps) => {
        // In a real app, this would use a context or a global state manager
        // For now, we'll just log to console and simulate the UI behavior
        console.log(`Toast [${variant}]: ${title} - ${description}`);

        // You could implement a notification system here if needed
    }, []);

    return { toast };
};
