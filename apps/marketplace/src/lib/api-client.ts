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
    register: (name: string, email: string, password: string) =>
      apiClient.post('/auth/register', { name, email, password }),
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

