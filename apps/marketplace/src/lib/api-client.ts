import axios from 'axios';
import https from 'https';

const isDevelopment = process.env.NODE_ENV === 'development';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.demosaas.local/api/v1';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  // Geliştirme ortamında self-signed sertifikalara izin ver
  httpsAgent: isDevelopment ? new https.Agent({ rejectUnauthorized: false }) : undefined,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Token varsa header'a ekle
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
    // Token expired veya unauthorized durumunda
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

// API fonksiyonları
export const api = {
  // Auth
  auth: {
    login: (email: string, password: string) =>
      apiClient.post('/auth/login', { email, password }),
    register: (data: any) =>
      apiClient.post('/auth/register', data),
    logout: () => apiClient.post('/auth/logout'),
    me: () => apiClient.get('/auth/me'),
  },

  // Templates
  templates: {
    getAll: () => apiClient.get('/templates'),
    getById: (id: string) => apiClient.get(`/templates/${id}`),
    getByType: (type: string) => apiClient.get(`/templates?type=${type}`),
  },

  // Sites
  sites: {
    getAll: () => apiClient.get('/sites'),
    getById: (id: string) => apiClient.get(`/sites/${id}`),
    create: (data: any) => apiClient.post('/sites', data),
    update: (id: string, data: any) => apiClient.put(`/sites/${id}`, data),
    delete: (id: string) => apiClient.delete(`/sites/${id}`),
    provision: (id: string, data: any) => apiClient.post(`/sites/${id}/provision`, data),
  },

  // Domains
  domains: {
    check: (domain: string) => apiClient.get(`/domains/check?domain=${domain}`),
  },

  // Organizations
  organizations: {
    getAll: () => apiClient.get('/organizations'),
    getById: (id: string) => apiClient.get(`/organizations/${id}`),
    create: (data: any) => apiClient.post('/organizations', data),
    update: (id: string, data: any) => apiClient.put(`/organizations/${id}`, data),
  },

  // Hosting Plans
  hostingPlans: {
    getAll: () => apiClient.get('/hosting-plans'),
  },

  // Payments
  payments: {
    paytr: {
      create: (data: any) => apiClient.post('/paytr-payments', data),
    }
  }
};

