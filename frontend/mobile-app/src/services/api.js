import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Update this to your computer's IP address
const API_BASE_URL = 'http://172.20.10.2:8000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = await AsyncStorage.getItem('refreshToken');
                const response = await api.post('/auth/token/refresh/', {
                    refresh: refreshToken,
                });


                const { access } = response.data;
                await AsyncStorage.setItem('accessToken', access);

                originalRequest.headers.Authorization = `Bearer ${access}`;
                return api(originalRequest);
            } catch (refreshError) {
                // Refresh failed, logout user
                await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    login: (username, password) =>
        api.post('/auth/login/', { username, password }),

    register: (userData) =>
        api.post('/auth/register/', userData),

    getProfile: () =>
        api.get('/profile/'),

    updateProfile: (userData) =>
        api.put('/profile/update/', userData),
};

// Courses API
export const coursesAPI = {
    getAll: (params = {}) =>
        api.get('/courses/', { params }),

    getById: (id) =>
        api.get(`/courses/${id}/`),

    enroll: (id) =>
        api.post(`/courses/${id}/enroll/`),

    getProgress: (id) =>
        api.get(`/courses/${id}/progress/`),
};

// Enrollments API
export const enrollmentsAPI = {
    getMyCourses: () =>
        api.get('/enrollments/'),
};

// Lessons API
export const lessonsAPI = {
    getById: (id) =>
        api.get(`/lessons/${id}/`),

    markComplete: (id) =>
        api.post(`/lessons/${id}/complete/`),
};

// Quizzes API
export const quizzesAPI = {
    getById: (id) =>
        api.get(`/quizzes/${id}/`),

    startAttempt: (id) =>
        api.post(`/quizzes/${id}/start_attempt/`),

    submitAttempt: (id, attemptId, answers) =>
        api.post(`/quizzes/${id}/submit_attempt/`, {
            attempt_id: attemptId,
            answers,
        }),
};

// Quiz Attempts API
export const quizAttemptsAPI = {
    getAll: () =>
        api.get('/quiz-attempts/'),
};

// Certificates API
export const certificatesAPI = {
    getAll: () =>
        api.get('/certificates/'),
};

// Notifications API
export const notificationsAPI = {
    getAll: () =>
        api.get('/notifications/'),

    markRead: (id) =>
        api.post(`/notifications/${id}/mark_read/`),

    markAllRead: () =>
        api.post('/notifications/mark_all_read/'),
};

// Dashboard API
export const dashboardAPI = {
    getStats: () =>
        api.get('/dashboard/stats/'),
};

export default api;
