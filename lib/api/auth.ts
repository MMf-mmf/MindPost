import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { TOKEN_STORAGE_KEYS } from './client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthError {
  message: string;
  status?: number;
}

/**
 * Login user with email and password
 */
export const login = async (credentials: LoginCredentials): Promise<AuthTokens> => {
  try {
    const response = await apiClient.post<AuthTokens>('/api/token/', credentials);
    
    // Store tokens
    await AsyncStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS_TOKEN, response.data.access);
    await AsyncStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH_TOKEN, response.data.refresh);
    
    return response.data;
  } catch (error: any) {
    // console.log('❌ API Auth: Login request failed');
    // console.log('🔍 API Auth: Error details:', {
    //   message: error.message,
    //   status: error.response?.status,
    //   statusText: error.response?.statusText,
    //   data: error.response?.data,
    //   config: {
    //     url: error.config?.url,
    //     baseURL: error.config?.baseURL,
    //     fullURL: `${error.config?.baseURL}${error.config?.url}`,
    //     method: error.config?.method,
    //     headers: error.config?.headers
    //   }
    // });
    
    const errorMessage = error.response?.data?.error || 'Login failed. Please check your credentials.';
    const errorStatus = error.response?.status;
    
    throw {
      message: errorMessage,
      status: errorStatus,
    } as AuthError;
  }
};

/**
 * Verify if the current token is valid
 */
export const verifyToken = async (token: string): Promise<boolean> => {
  try {
    await apiClient.post('/api/token/verify/', { token });
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Refresh the access token using the refresh token
 */
export const refreshToken = async (refreshToken: string): Promise<string | null> => {
  try {
    const response = await apiClient.post<{ access: string }>('/api/token/refresh/', {
      refresh: refreshToken,
    });
    
    if (response.data.access) {
      await AsyncStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS_TOKEN, response.data.access);
      return response.data.access;
    }
    
    return null;
  } catch (error) {
    console.error('Error refreshing token:', error);
    return null;
  }
};

/**
 * Logout user by removing tokens
 */
export const logout = async (): Promise<void> => {
  await AsyncStorage.multiRemove([
    TOKEN_STORAGE_KEYS.ACCESS_TOKEN,
    TOKEN_STORAGE_KEYS.REFRESH_TOKEN,
  ]);
};

/**
 * Delete user account
 */
export const deleteAccount = async (): Promise<void> => {
  try {
    await apiClient.post('/api/account/delete/');
    // After deleting the account, log the user out
    await logout();
  } catch (error: any) {
    const errorMessage = error.response?.data?.error || 'Account deletion failed. Please try again.';
    const errorStatus = error.response?.status;

    throw {
      message: errorMessage,
      status: errorStatus,
    } as AuthError;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    // First check if we have tokens
    const [accessToken, refreshTokenValue] = await Promise.all([
      AsyncStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS_TOKEN),
      AsyncStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH_TOKEN)
    ]);
    
    if (!accessToken && !refreshTokenValue) {
      return false;
    }
    
    // If we have an access token, try to verify it
    if (accessToken) {
      try {
        const isValid = await verifyToken(accessToken);
        if (isValid) return true;
      } catch (error) {
        console.error('Token verification error:', error);
      }
    }
    
    // If access token is invalid or missing but we have refresh token, try refresh
    if (refreshTokenValue) {
      try {
        const newAccessToken = await refreshToken(refreshTokenValue);
        if (newAccessToken) return true;
      } catch (error) {
        console.error('Token refresh error:', error);
      }
    }
    
    // If all attempts fail, clear tokens and return false
    await AsyncStorage.multiRemove([
      TOKEN_STORAGE_KEYS.ACCESS_TOKEN,
      TOKEN_STORAGE_KEYS.REFRESH_TOKEN
    ]);
    return false;
    
  } catch (error) {
    console.error('Error checking authentication:', error);
    // Clear tokens on error to prevent stuck states
    await AsyncStorage.multiRemove([
      TOKEN_STORAGE_KEYS.ACCESS_TOKEN,
      TOKEN_STORAGE_KEYS.REFRESH_TOKEN
    ]);
    return false;
  }
};
