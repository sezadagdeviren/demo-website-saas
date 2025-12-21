'use client';

import React from 'react';
import { useTheme } from '@demo-saas/themes';
import { PortfolioData, defaultPortfolioData } from '@/lib/demo-data';

// Merge content data with defaults
function mergePortfolioData(
    defaults: PortfolioData,
    customData?: Partial<PortfolioData>
): PortfolioData {
    if (!customData) return defaults;

    return {
        hero: { ...defaults.hero, ...customData.hero },
        about: { ...defaults.about, ...customData.about },
        services: { ...defaults.services, ...customData.services },
        projects: { ...defaults.projects, ...customData.projects },
        testimonials: { ...defaults.testimonials, ...customData.testimonials },
        contact: { ...defaults.contact, ...customData.contact },
    };
}

export function useCustomization() {
    const { customization, loading, siteId, refresh } = useTheme();

    // Merge theme customization with portfolio specific demo data
    const portfolioData = mergePortfolioData(
        defaultPortfolioData,
        customization?.contentData as Partial<PortfolioData>
    );

    return {
        customization,
        portfolioData,
        loading,
        siteId,
        refresh
    };
}

// Keep the provider as a pass-through to avoid breaking imports
export function CustomizationProvider({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
