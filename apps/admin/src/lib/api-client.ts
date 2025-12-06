import axios from 'axios';

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('auth_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('auth_token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;

// API functions
export const api = {
    // Dashboard Stats
    dashboard: {
        getStats: () => apiClient.get('/dashboard/stats'),
    },

    // Tenants
    tenants: {
        getAll: () => apiClient.get('/tenants'),
        getById: (id: string) => apiClient.get(`/tenants/${id}`),
        create: (data: any) => apiClient.post('/tenants', data),
        update: (id: string, data: any) => apiClient.put(`/tenants/${id}`, data),
        delete: (id: string) => apiClient.delete(`/tenants/${id}`),
    },

    // Sites
    sites: {
        getAll: () => apiClient.get('/sites'),
        getById: (id: string) => apiClient.get(`/sites/${id}`),
    },

    // Templates
    templates: {
        getAll: () => apiClient.get('/templates'),
        getById: (id: string) => apiClient.get(`/templates/${id}`),
    },

    // Users
    users: {
        getAll: () => apiClient.get('/users'),
        getById: (id: string) => apiClient.get(`/users/${id}`),
    },
};
