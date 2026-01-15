import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000/api', // Alamat Backend kamu
});

// Tambahkan token otomatis jika user sudah login
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;