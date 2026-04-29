import apiClient from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
    // Login
    async login(email, password) {
        const response = await apiClient.post('/login', { email, password });
        if (response.data.token) {
            await AsyncStorage.setItem('authToken', response.data.token);
            await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
    },

    // Signup - Step 1: Send verification code
    async signup(firstName, lastName, email, password) {
        const response = await apiClient.post('/signup', {
            firstName,
            lastName,
            email,
            password,
        });
        return response.data;
    },

    // Signup - Step 2: Verify code
    async verifySignup(email, code) {
        const response = await apiClient.post('/signup/verify', { email, code });
        return response.data;
    },

    // Logout
    async logout() {
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('user');
    },

    // Get current user
    async getCurrentUser() {
        const userJson = await AsyncStorage.getItem('user');
        return userJson ? JSON.parse(userJson) : null;
    },

    // Check if user is authenticated
    async isAuthenticated() {
        const token = await AsyncStorage.getItem('authToken');
        return !!token;
    },

    // Forgot password
    async forgotPassword(email) {
        const response = await apiClient.post('/forgot-password', { email });
        return response.data;
    },

    // Reset password
    async resetPassword(token, newPassword) {
        const response = await apiClient.post('/reset-password-confirm', {
            token,
            newPassword,
        });
        return response.data;
    },
};
