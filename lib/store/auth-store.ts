import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TOKEN_STORAGE_KEYS } from '../api/client';
import { isAuthenticated, login, logout, deleteAccount, LoginCredentials, AuthTokens, AuthError } from '../api/auth';

interface AuthState {
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  checkAuthStatus: () => Promise<boolean>;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isLoggedIn: false,
  isLoading: false,
  error: null,
  
  checkAuthStatus: async () => {
    const state = get();
    // If already checking auth, don't start another check
    if (state.isLoading) return state.isLoggedIn;
    
    set({ isLoading: true, error: null });
    try {
      const authenticated = await isAuthenticated();
      // Set both states at once to prevent multiple renders
      set({ 
        isLoggedIn: authenticated, 
        isLoading: false 
      });
      return authenticated;
    } catch (error) {
      console.error('Error checking auth status:', error);
      // Clear all auth state on error
      set({ 
        isLoggedIn: false, 
        isLoading: false,
        error: 'Authentication check failed'
      });
      return false;
    }
  },
  
  login: async (credentials: LoginCredentials) => {
    const state = get();
    if (state.isLoading) return;
    
    set({ isLoading: true, error: null });
    try {
      await login(credentials);
      set({ isLoggedIn: true, isLoading: false });
    } catch (error) {
      const authError = error as AuthError;
      const errorMessage = authError.message || 'Login failed. Please try again.';
      set({ 
        isLoggedIn: false, 
        isLoading: false, 
        error: errorMessage 
      });
      throw error;
    }
  },
  
  logout: async () => {
    const state = get();
    if (state.isLoading) return;
    
    set({ isLoading: true });
    try {
      await logout();
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      // Always ensure we clear the auth state
      set({ isLoggedIn: false, isLoading: false, error: null });
    }
  },

  deleteAccount: async () => {
    const state = get();
    if (state.isLoading) return;

    set({ isLoading: true, error: null });
    try {
      await deleteAccount();
      set({ isLoggedIn: false, isLoading: false });
    } catch (error) {
      const authError = error as AuthError;
      const errorMessage = authError.message || 'Account deletion failed. Please try again.';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },
  
  clearError: () => {
    set({ error: null });
  },
}));
