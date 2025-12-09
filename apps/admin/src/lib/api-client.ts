import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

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

// Admin API
export const adminApi = {
    // Authentication
    login: (email: string, password: string) =>
        apiClient.post('/admin/login', { email, password }),

    // Statistics
    getStats: () => apiClient.get('/admin/stats'),

    // Users
    getUsers: (page = 1, limit = 10, filters?: any) =>
        apiClient.get('/admin/users', { params: { page, limit, ...filters } }),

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

    // Sites
    getSites: (page = 1, limit = 10, filters?: any) =>
        apiClient.get('/admin/sites', { params: { page, limit, ...filters } }),

    updateSite: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}`, data),

    deleteSite: (id: string) =>
        apiClient.delete(`/admin/sites/${id}`),

    suspendSite: (id: string) =>
        apiClient.post(`/admin/sites/${id}/suspend`),

    activateSite: (id: string) =>
        apiClient.post(`/admin/sites/${id}/activate`),

    // Activity
    getActivity: () => apiClient.get('/admin/activity'),

    // Orders
    getOrders: (page = 1, limit = 20) =>
        apiClient.get('/admin/orders', { params: { page, limit } }),

    // Site Details
    getSite: (id: string) => apiClient.get(`/sites/${id}`),

    // Site Customization
    getSiteCustomization: (id: string) => apiClient.get(`/sites/${id}/customization`),

    updateSiteBranding: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/customization/branding`, data),

    updateSiteVisualContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/customization/content`, data),

    updateSiteBlocks: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/customization/blocks`, data),

    updateSiteTypography: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/customization/typography`, data),

    // Advanced Settings (Super Admin)
    getAdvancedConfig: (id: string) =>
        apiClient.get(`/admin/sites/${id}/advanced-config`),

    updateGlobalStyles: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/global-styles`, data),

    updateApiKeys: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/api-keys`, data),

    updateCustomCode: (id: string, data: any) =>
        apiClient.put(`/admin/sites/${id}/custom-code`, data),

    // Content Management (NEW)
    getSiteContent: (id: string) =>
        apiClient.get(`/sites/${id}/content`),

    updateSiteContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content`, data),

    updateHeroContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content/hero`, data),

    updateAboutContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content/about`, data),

    updateServicesContent: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/content/services`, data),

    // Advanced Styles (NEW)
    updateAdvancedStyles: (id: string, data: any) =>
        apiClient.put(`/sites/${id}/advanced-styles`, data),

    // Domain Management
    getDomains: (page = 1, limit = 20, status?: string) =>
        apiClient.get('/domains', { params: { page, limit, status } }),

    getSiteDomains: (siteId: string) =>
        apiClient.get(`/domains/site/${siteId}`),

    addDomain: (data: { siteId: string; domain: string; isPrimary?: boolean }) =>
        apiClient.post('/domains', data),

    verifyDomain: (domainId: string) =>
        apiClient.get(`/domains/${domainId}/verify`),

    setupSSL: (domainId: string) =>
        apiClient.post(`/domains/${domainId}/ssl`),

    deleteDomain: (domainId: string) =>
        apiClient.delete(`/domains/${domainId}`),

    // Hosting Management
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
};

export default apiClient;
