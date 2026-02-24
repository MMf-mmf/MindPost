import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/auth-store';
import { LoginCredentials } from '../api/auth';

export const useAuth = () => {
  const router = useRouter();
  const isLoggedIn = useAuthStore(state => state.isLoggedIn);
  const isLoading = useAuthStore(state => state.isLoading);
  const error = useAuthStore(state => state.error);
  const login = useAuthStore(state => state.login);
  const logout = useAuthStore(state => state.logout);
  const deleteAccount = useAuthStore(state => state.deleteAccount);
  const clearError = useAuthStore(state => state.clearError);

  // Login function with navigation
  const handleLogin = async (credentials: LoginCredentials) => {
    try {
      await login(credentials);
      return true;
    } catch (error) {
      return false;
    }
  };

  // Logout function with navigation
  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  // Delete account function with navigation
  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      router.replace('/login');
      return true;
    } catch (error) {
      return false;
    }
  };

  return {
    isLoggedIn,
    isLoading,
    error,
    login: handleLogin,
    logout: handleLogout,
    deleteAccount: handleDeleteAccount,
    clearError,
  };
};
