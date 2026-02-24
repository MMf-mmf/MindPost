import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useSegments, useRouter } from 'expo-router';
import { useAuthStore } from '@/lib/store/auth-store';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const segments = useSegments();
  const router = useRouter();
  const checkAuthStatus = useAuthStore(state => state.checkAuthStatus);
  const isLoading = useAuthStore(state => state.isLoading);
  const isLoggedIn = useAuthStore(state => state.isLoggedIn);
  
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Add a timeout to prevent infinite loading
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Auth check timeout')), 5000);
        });

        // Race between auth check and timeout
        await Promise.race([
          checkAuthStatus(),
          timeoutPromise
        ]);
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    initializeAuth();
  }, []);

  // Handle protected route access
  useEffect(() => {
    if (!isInitialized || isLoading) return;

    const inProtectedGroup = segments[0] === '(tabs)' || segments[0] === 'brain-dump';
    const inAuthGroup = segments[0] === '(auth)';

    if (!isLoggedIn && inProtectedGroup) {
      router.replace('/login');
    } else if (isLoggedIn && inAuthGroup) {
      router.replace('/');
    }
  }, [isLoggedIn, segments, isInitialized, isLoading]);
  
  if (!isInitialized) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  
  return children;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff'
  }
});
