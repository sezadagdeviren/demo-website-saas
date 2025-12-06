'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';

export interface Site {
    id: string;
    name: string;
    subdomain: string;
    customDomain?: string;
    templateId: string;
    organizationId: string;
    status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
    settings: any;
    createdAt: string;
    updatedAt: string;
}

export interface DashboardStats {
    totalSites: number;
    activeSites: number;
    draftSites: number;
    totalVisitors: number;
}

export function useSites() {
    const [sites, setSites] = useState<Site[]>([]);
    const [stats, setStats] = useState<DashboardStats>({
        totalSites: 0,
        activeSites: 0,
        draftSites: 0,
        totalVisitors: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchSites();
    }, []);

    const fetchSites = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await api.sites.getAll();

            if (response.data.status === 'success') {
                const sitesData = response.data.data;
                setSites(sitesData);

                // Calculate stats
                setStats({
                    totalSites: sitesData.length,
                    activeSites: sitesData.filter((s: Site) => s.status === 'ACTIVE').length,
                    draftSites: sitesData.filter((s: Site) => s.status === 'INACTIVE').length,
                    totalVisitors: 0, // Bu veri backend'den gelecek
                });
            } else {
                setError('Siteler yüklenemedi');
            }
        } catch (err) {
            setError('Siteler yüklenirken bir hata oluştu');
            console.error('Error fetching sites:', err);
            // Mock data kullan hata durumunda
            setSites([]);
        } finally {
            setLoading(false);
        }
    };

    const deleteSite = async (id: string) => {
        try {
            await api.sites.delete(id);
            await fetchSites(); // Refresh list
        } catch (err) {
            throw new Error('Site silinirken bir hata oluştu');
        }
    };

    return {
        sites,
        stats,
        loading,
        error,
        fetchSites,
        deleteSite,
    };
}
