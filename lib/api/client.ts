import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Set EXPO_PUBLIC_API_BASE_URL in your .env file (see .env.example)
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://your-backend-url.com';

// Token storage keys
export const TOKEN_STORAGE_KEYS = {
  ACCESS_TOKEN: 'braindump_access_token',
  REFRESH_TOKEN: 'braindump_refresh_token',
};

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token to requests
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Don't add token for auth endpoints
    if (
      config.url?.includes('/api/token/') &&
      !config.url?.includes('/api/token/refresh/')
    ) {
      return config;
    }

    try {
      const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS_TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token from storage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;
    
    // If error is 401 and not from the refresh token endpoint
    if (
      error.response?.status === 401 &&
      originalRequest &&
      originalRequest.url !== '/api/token/refresh/'
    ) {
      try {
        // Get refresh token
        const refreshToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH_TOKEN);
        
        if (!refreshToken) {
          // No refresh token, user needs to login again
          return Promise.reject(error);
        }
        
        // Try to get new access token
        const response = await axios.post(`${API_BASE_URL}/api/token/refresh/`, {
          refresh: refreshToken,
        });
        
        if (response.data.access) {
          // Save new access token
          await AsyncStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS_TOKEN, response.data.access);
          
          // Update authorization header
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
          }
          
          // Retry original request
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        console.error('Error refreshing token:', refreshError);
        // Clear tokens on refresh error
        await AsyncStorage.multiRemove([
          TOKEN_STORAGE_KEYS.ACCESS_TOKEN,
          TOKEN_STORAGE_KEYS.REFRESH_TOKEN,
        ]);
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
