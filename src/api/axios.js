import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api', // Hii ni URL ya Laravel
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

// Hii sehemu inasaidia kuongeza Token ya login moja kwa moja
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;