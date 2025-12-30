'use client'

import { useCallback } from 'react';

interface ToastProps {
    title: string;
    description?: string;
    variant?: 'default' | 'destructive' | 'success';
}

export const useToast = () => {
    const toast = useCallback(({ title, description, variant = 'default' }: ToastProps) => {
        // In a real app, this would use a context or a global state manager
        // For now, we'll just log to console and simulate the UI behavior
        console.log(`Toast [${variant}]: ${title} - ${description}`);
    }, []);

    return { toast };
};
