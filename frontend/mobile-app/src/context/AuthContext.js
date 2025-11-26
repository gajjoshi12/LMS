import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load user from storage on app start
    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const userData = await AsyncStorage.getItem('user');
            const accessToken = await AsyncStorage.getItem('accessToken');

            if (userData && accessToken) {
                setUser(JSON.parse(userData));
            }
        } catch (err) {
            console.error('Error loading user:', err);
        } finally {
            setLoading(false);
        }
    };


    const login = async (username, password) => {
        try {
            setError(null);
            setLoading(true);

            const response = await authAPI.login(username, password);
            const { user: userData, tokens } = response.data;

            // Save to AsyncStorage
            await AsyncStorage.setItem('user', JSON.stringify(userData));
            await AsyncStorage.setItem('accessToken', tokens.access);
            await AsyncStorage.setItem('refreshToken', tokens.refresh);

            setUser(userData);
            return { success: true };
        } catch (err) {
            const errorMessage = err.response?.data?.error || 'Login failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        } finally {
            setLoading(false);
        }
    };

    const register = async (userData) => {
        try {
            setError(null);
            setLoading(true);

            const response = await authAPI.register(userData);
            const { user: newUser, tokens } = response.data;

            // Save to AsyncStorage
            await AsyncStorage.setItem('user', JSON.stringify(newUser));
            await AsyncStorage.setItem('accessToken', tokens.access);
            await AsyncStorage.setItem('refreshToken', tokens.refresh);

            setUser(newUser);
            return { success: true };
        } catch (err) {
            const errorMessage = err.response?.data || 'Registration failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.multiRemove(['user', 'accessToken', 'refreshToken']);
            setUser(null);
            return { success: true };
        } catch (err) {
            console.error('Error logging out:', err);
            return { success: false };
        }
    };


    const updateUser = async (userData) => {
        try {
            const response = await authAPI.updateProfile(userData);
            const updatedUser = response.data;

            await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);

            return { success: true };
        } catch (err) {
            const errorMessage = err.response?.data || 'Update failed';
            return { success: false, error: errorMessage };
        }
    };

    const value = {
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
