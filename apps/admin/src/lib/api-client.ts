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
};

export default apiClient;
