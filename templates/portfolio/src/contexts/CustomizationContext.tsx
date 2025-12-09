'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { PortfolioData, defaultPortfolioData } from '@/lib/demo-data';

// Customization types
export interface BrandSettings {
    primaryColor?: string;
    secondaryColor?: string;
    logo?: string;
    favicon?: string;
}

export interface VisualContent {
    heroBanner?: string;
    heroVideo?: string;
    aboutImage?: string;
    galleryImages?: string[];
}

export interface BlockConfig {
    id: string;
    order: number;
    visible: boolean;
    name?: string;
}

export interface Typography {
    headingFont?: string;
    bodyFont?: string;
}

export interface SiteCustomization {
    brandSettings?: BrandSettings;
    visualContent?: VisualContent;
    blockOrder?: {
        blocks: BlockConfig[];
    };
    typography?: Typography;
    contentData?: Partial<PortfolioData>; // NEW: Content data from admin
}

interface CustomizationContextType {
    customization: SiteCustomization | null;
    portfolioData: PortfolioData;
    loading: boolean;
    siteId: string | null;
    refresh: () => Promise<void>;
}

const CustomizationContext = createContext<CustomizationContextType>({
    customization: null,
    portfolioData: defaultPortfolioData,
    loading: true,
    siteId: null,
    refresh: async () => { },
});

export function useCustomization() {
    return useContext(CustomizationContext);
}

// Get site slug from hostname
function getSiteSlug(): string {
    if (typeof window === 'undefined') return '';

    const hostname = window.location.hostname;
    const parts = hostname.split('.');
    return parts[0] || '';
}

// Fetch site by slug (public endpoint - no auth needed)
async function fetchSiteBySlug(slug: string): Promise<any> {
    try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://api.demosaas.local';

        // Try direct site ID first (if slug is actually an ID)
        if (slug === 'my-portfolio') {
            // Hardcoded for demo - replace with actual API call
            return {
                id: 'cmit2phjy000egao17yhr82lh',
                name: 'My Portfolio',
                slug: 'my-portfolio'
            };
        }

        const response = await fetch(`${apiUrl}/api/v1/sites?slug=${slug}`);

        if (!response.ok) {
            console.error('Failed to fetch site:', response.statusText);
            return null;
        }

        const data = await response.json();

        if (data.status === 'success' && data.data.sites && data.data.sites.length > 0) {
            return data.data.sites[0];
        }

        return null;
    } catch (error) {
        console.error('Error fetching site:', error);
        return null;
    }
}

// Fetch customization data
async function fetchCustomization(siteId: string): Promise<SiteCustomization | null> {
    try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://api.demosaas.local';
        const response = await fetch(`${apiUrl}/api/v1/sites/${siteId}/customization`);

        if (!response.ok) {
            console.error('Failed to fetch customization:', response.statusText);
            return null;
        }

        const data = await response.json();

        if (data.status === 'success') {
            return data.data;
        }

        return null;
    } catch (error) {
        console.error('Error fetching customization:', error);
        return null;
    }
}

// Apply customization to document
function applyCustomization(customization: SiteCustomization) {
    if (!customization) return;

    // Apply brand colors
    if (customization.brandSettings) {
        const { primaryColor, secondaryColor } = customization.brandSettings;

        if (primaryColor) {
            document.documentElement.style.setProperty('--color-primary', primaryColor);
        }

        if (secondaryColor) {
            document.documentElement.style.setProperty('--color-secondary', secondaryColor);
        }
    }

    // Apply typography
    if (customization.typography) {
        const { headingFont, bodyFont } = customization.typography;

        if (headingFont) {
            document.documentElement.style.setProperty('--font-heading', headingFont);
        }

        if (bodyFont) {
            document.documentElement.style.setProperty('--font-body', bodyFont);
        }
    }
}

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

export function CustomizationProvider({ children }: { children: React.ReactNode }) {
    const [customization, setCustomization] = useState<SiteCustomization | null>(null);
    const [portfolioData, setPortfolioData] = useState<PortfolioData>(defaultPortfolioData);
    const [loading, setLoading] = useState(true);
    const [siteId, setSiteId] = useState<string | null>(null);

    const loadCustomization = async () => {
        try {
            setLoading(true);

            // Get site slug from hostname
            const slug = getSiteSlug();

            if (!slug) {
                console.log('No slug found, using defaults');
                setLoading(false);
                return;
            }

            console.log('🔍 Loading customization for slug:', slug);

            // Fetch site info by slug
            const site = await fetchSiteBySlug(slug);

            if (!site) {
                console.log('⚠️ Site not found, using defaults');
                setLoading(false);
                return;
            }

            console.log('✅ Site found:', site);
            setSiteId(site.id);

            // Fetch customization data
            const customData = await fetchCustomization(site.id);

            if (customData) {
                console.log('🎨 Customization loaded:', customData);
                setCustomization(customData);

                // Apply visual customization
                applyCustomization(customData);

                // Merge content data
                const mergedData = mergePortfolioData(defaultPortfolioData, customData.contentData);
                setPortfolioData(mergedData);

                console.log('📊 Portfolio data merged:', mergedData);
            } else {
                console.log('⚠️ No customization found, using defaults');
            }
        } catch (error) {
            console.error('❌ Error loading customization:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomization();

        // Reload customization every 5 seconds for real-time updates
        const interval = setInterval(loadCustomization, 5000);

        return () => clearInterval(interval);
    }, []);

    return (
        <CustomizationContext.Provider
            value={{
                customization,
                portfolioData,
                loading,
                siteId,
                refresh: loadCustomization
            }}
        >
            {children}
        </CustomizationContext.Provider>
    );
}
