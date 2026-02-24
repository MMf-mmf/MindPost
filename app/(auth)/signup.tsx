import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Link as ExpoLink } from 'expo-router'; // Rename Expo Link to avoid conflict
import { openFormBrowser } from '@/lib/utils/browser';
import { Button } from '@/components/catalyst/Button';
import { Heading } from '@/components/catalyst/Heading'; // Keep Heading
import { Text } from '@/components/catalyst/Text'; // Import Catalyst Text
import { Link } from '@/components/catalyst/Link'; // Import Catalyst Link
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';

const SIGNUP_URL = 'https://mindpost.site/auth/signup/';

export default function SignupScreen() {
  // Keep primaryColor for the login link text
  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');

  const handleOpenSignupUrl = async () => {
    await openFormBrowser(SIGNUP_URL);
  };

  return (
    // Add backgroundColor: 'transparent' to allow the global background to show
    <ThemedView style={[styles.container, { backgroundColor: 'transparent' }]}>
      <View style={styles.formContainer}>
        <Heading className="text-center mb-6">Sign Up</Heading>

        <Text className="text-center mb-4 text-zinc-600 dark:text-zinc-400">
          To create a new account or manage your subscription, please visit our website.
        </Text>
        <Text className="text-center mb-6 text-zinc-600 dark:text-zinc-400">
          You can return to the app and log in after signing up.
        </Text>

        {/* Use Catalyst Link to open external URL */}
        <Link onPress={handleOpenSignupUrl} className="justify-center mb-6">
          <Text className="text-blue-600 dark:text-blue-400 underline">
            Go to Website Signup Page
          </Text>
        </Link>

        <View style={styles.footer}>
          <Text className="text-zinc-600 dark:text-zinc-400">Already have an account? </Text>
          {/* Use ExpoLink for internal navigation */}
          <ExpoLink href="/login" asChild>
             <Button variant="plain" className="py-0 px-1">
               <Text style={{ color: primaryColor }}>Login</Text>
             </Button>
          </ExpoLink>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  // Removed error styles as they are no longer needed
});
