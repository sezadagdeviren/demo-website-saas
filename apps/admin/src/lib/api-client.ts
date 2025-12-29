import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.digitalcrossmarketing.com/api/v1';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = sessionStorage.getItem('adminToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Admin API Centralized Client
export const adminApi = {
    // 1. Authentication
    login: (email: string, password: string) =>
        apiClient.post('/admin/login', { email, password }),
    getHealth: () => apiClient.get('/admin/health'),

    // 2. Dashboard Statistics
    getStats: (params?: any) => apiClient.get('/admin/stats', { params }),
    getGrowthStats: (params?: any) => apiClient.get('/admin/stats/growth', { params }),
    getRevenueStats: (params?: any) => apiClient.get('/admin/stats/revenue', { params }),
    getTopTemplates: () => apiClient.get('/admin/stats/top-templates'),
    getChurnRate: () => apiClient.get('/admin/stats/churn'),
    getActivity: () => apiClient.get('/admin/activity'),
    getLogs: (params?: any) => apiClient.get('/admin/logs', { params }),

    exportReport: (type: 'users' | 'sites' | 'payments') =>
        `${API_URL}/admin/stats/export?type=${type}`,

    // 3. Template Management
    getTemplates: (params?: { type?: string; isActive?: boolean }) =>
        apiClient.get('/templates', { params }),
    createTemplate: (data: any) =>
        apiClient.post('/templates', data),
    updateTemplate: (id: string, data: any) =>
        apiClient.put(`/templates/${id}`, data),
    deleteTemplate: (id: string) =>
        apiClient.delete(`/templates/${id}`),

    // 4. User Management
    getUsers: (page = 1, limit = 10, filters?: any) =>
        apiClient.get('/admin/users', { params: { page, limit, ...filters } }),
    createUser: (data: any) =>
        apiClient.post('/admin/users', data),
    updateUser: (id: string, data: any) =>
        apiClient.put(`/admin/users/${id}`, data),
    deleteUser: (id: string) =>
        apiClient.delete(`/admin/users/${id}`),
    banUser: (id: string) =>
        apiClient.post(`/admin/users/${id}/ban`),
    suspendUser: (id: string) =>
        apiClient.post(`/admin/users/${id}/suspend`),
    activateUser: (id: string) =>
        apiClient.post(`/admin/users/${id}/activate`),

    // 5. Site Management (Centralized under /admin/sites)
    getSites: (page = 1, limit = 10, filters?: any) =>
        apiClient.get('/admin/sites', { params: { page, limit, ...filters } }),
    getSite: (id: string) =>
        apiClient.get(`/admin/sites/${id}`),
    updateSite: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}`, data),
    deleteSite: (id: string) =>
        apiClient.delete(`/admin/sites/${id}`),
    suspendSite: (id: string) =>
        apiClient.post(`/admin/sites/${id}/suspend`),
    activateSite: (id: string) =>
        apiClient.post(`/admin/sites/${id}/activate`),

    // 6. Site Advanced Configuration & Customization
    getSiteConfig: (id: string) =>
        apiClient.get(`/admin/sites/${id}/advanced-config`),
    getAdvancedConfig: (id: string) =>
        apiClient.get(`/admin/sites/${id}/advanced-config`),
    getSiteCustomization: (id: string) =>
        apiClient.get(`/admin/sites/${id}/advanced-config`),
    updateGlobalStyles: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/global-styles`, data),
    updateBrandSettings: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/brand-settings`, data),
    updateTypography: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/typography`, data),
    updateApiKeys: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/api-keys`, data),
    updateCustomCode: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/custom-code`, data),
    updateSiteCode: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/custom-code`, data),

    // 6.b Site Content & Advanced Styles (Used in Customization)
    getSiteContent: (id: string) =>
        apiClient.get(`/sites/${id}/content`),
    updateSiteContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content`, data),
    updateSiteContentData: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content`, data),
    updateHeroContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content/hero`, data),
    updateAboutContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content/about`, data),
    updateServicesContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content/services`, data),
    updateAdvancedStyles: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/advanced-styles`, data),

    // Legacy Aliases for compatibility
    updateSiteBranding: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/brand-settings`, data),
    updateSiteTypography: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/typography`, data),
    updateSiteAnalytics: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/api-keys`, data),
    updateSiteStatus: (id: string, status: string) =>
        apiClient.put(`/admin/sites/${id}/status`, { status }),
    updateSiteVisualContent: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/brand-settings`, data), // Map to brand settings if specific route missing
    updateSiteBlocks: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/brand-settings`, data), // Map to brand settings if specific route missing
    updateSiteSeo: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/brand-settings`, data), // Map to brand settings if specific route missing

    // 7. Hosting Management
    getHostingInfo: (siteId: string) =>
        apiClient.get(`/admin/sites/${siteId}/hosting`),
    updateHostingInfo: (siteId: string, data: any) =>
        apiClient.put(`/admin/sites/${siteId}/hosting`, data),
    updateHostingConfig: (siteId: string, data: any) =>
        apiClient.put(`/admin/sites/${siteId}/hosting/config`, data),
    testHostingConnection: (siteId: string) =>
        apiClient.post(`/admin/sites/${siteId}/hosting/test-connection`),
    getHostingResources: (siteId: string) =>
        apiClient.get(`/admin/sites/${siteId}/hosting/resources`),
    deployToHosting: (siteId: string) =>
        apiClient.post(`/admin/sites/${siteId}/hosting/deploy`),
    createBackup: (siteId: string) =>
        apiClient.post(`/admin/sites/${siteId}/hosting/backup`),
    getBackups: (siteId: string) =>
        apiClient.get(`/admin/sites/${siteId}/hosting/backups`),
    getHostingProviders: () =>
        apiClient.get('/admin/hosting/providers'),

    // 7.b Site Domain Management (Used in Advanced Settings)
    getSiteDomains: (id: string) =>
        apiClient.get(`/sites/${id}/domains`),
    addSiteDomain: (id: string, domain: string) =>
        apiClient.post(`/sites/${id}/domains`, { domain }),
    removeSiteDomain: (id: string, domainId: string) =>
        apiClient.delete(`/sites/${id}/domains/${domainId}`),
    verifySiteDomain: (id: string, domainId: string) =>
        apiClient.post(`/sites/${id}/domains/${domainId}/verify`),

    // 8. Hosting Plans
    getHostingPlans: () =>
        apiClient.get('/hosting-plans'),
    createHostingPlan: (data: any) =>
        apiClient.post('/hosting-plans', data),
    updateHostingPlan: (id: string, data: any) =>
        apiClient.put(`/hosting-plans/${id}`, data),
    deleteHostingPlan: (id: string) =>
        apiClient.delete(`/hosting-plans/${id}`),

    // 9. Domain Management
    getDomains: (page = 1, limit = 20, status?: string) =>
        apiClient.get('/domains', { params: { page, limit, status } }),
    verifyDomain: (id: string) =>
        apiClient.get(`/domains/${id}/verify`),
    deleteDomain: (id: string) =>
        apiClient.delete(`/domains/${id}`),
    setupSSL: (id: string) =>
        apiClient.post(`/domains/${id}/ssl`),
    setPrimaryDomain: (id: string) =>
        apiClient.post(`/domains/${id}/primary`),

    // 10. Orders & Settings
    getOrders: (page = 1, limit = 20) =>
        apiClient.get('/admin/orders', { params: { page, limit } }),
    getSettings: () => apiClient.get('/admin/settings'),
    updateSettings: (data: any) => apiClient.put('/admin/settings', data),
};

export default apiClient;
