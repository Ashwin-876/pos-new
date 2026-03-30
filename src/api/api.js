import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const productApi = {
    getAll: () => api.get('/products'),
    create: (data) => api.post('/products', data),
};

export const customerApi = {
    getAll: () => api.get('/customers'),
    create: (data) => api.post('/customers', data),
};

export const salesApi = {
    create: (data) => api.post('/sales', data),
};

export const categoryApi = {
    getAll: () => api.get('/categories'),
};

export const authApi = {
    login: (credentials) => api.post('/login', credentials),
};

export const sessionApi = {
    start: (data) => api.post('/sessions/start', data),
    end: (data) => api.post('/sessions/end', data),
    getActive: () => api.get('/sessions/active'),
    getHistory: (userId) => api.get('/sessions/history', { params: { userId } }),
};

export default api;
