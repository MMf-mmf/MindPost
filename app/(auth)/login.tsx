import React, { useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'; // Added KeyboardAvoidingView, Platform
import { Link } from 'expo-router';
import { useAuth } from '@/lib/hooks/useAuth';
import { Button } from '@/components/catalyst/Button';
import { Input } from '@/components/catalyst/Input';
import { FieldGroup, Field, Label } from '@/components/catalyst/Fieldset';
import { Heading, Subheading } from '@/components/catalyst/Heading'; // Import Heading components
import { ThemedText } from '@/components/ThemedText'; // Keep for error/footer text for now
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function LoginScreen() {
  const [email, setemail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error, clearError } = useAuth();

  // Keep primaryColor for the link text, remove others used for input styling
  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');

  const handleLogin = async () => {
    if (email.trim() === '' || password.trim() === '') {
      return;
    }
    
    clearError();
    await login({ email, password });
  };
  
  return (
    // Add backgroundColor: 'transparent' to allow the global background to show
    <ThemedView style={[styles.container, { backgroundColor: 'transparent' }]}>
      {/* Wrap form in KeyboardAvoidingView */}
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0} // Adjust offset as needed, e.g., for headers
      >
        <View style={styles.formContainer}>
          {/* Replace ThemedText with Heading and Subheading */}
          <Heading className="text-center mb-2">Mind Post</Heading>
        <Subheading className="text-center mb-6 text-zinc-500 dark:text-zinc-400">Login to your account</Subheading>

        {error && (
          <View style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </View>
        )}

        {/* Wrap inputs in FieldGroup and Field */}
        <FieldGroup>
          <Field className="mb-4"> {/* Add margin bottom manually */}
            <Label>Email</Label>
            <Input
              placeholder="your@email.com" // More descriptive placeholder
              value={email}
              onChangeText={setemail}
              autoCapitalize="none"
              keyboardType="email-address"
              invalid={!!error} // Pass invalid state based on error
              // className="mb-4" // Margin moved to Field
            />
          </Field>

          <Field className="mb-4"> {/* Add margin bottom manually */}
            <Label>Password</Label>
            <Input
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              invalid={!!error} // Pass invalid state based on error
              // className="mb-4" // Margin moved to Field
            />
          </Field>
        </FieldGroup>

        {/* Catalyst Button */}
        <Button
          variant="solid"
          color="blue" // Or another suitable color from your theme/Catalyst
          onPress={handleLogin}
          disabled={isLoading}
          className="mt-2" // Add margin top using Tailwind
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" /> // Keep indicator, adjust color if needed based on button variant
          ) : (
            "Login" // Button text is now direct children
          )}
        </Button>

        <View style={styles.footer}>
          <ThemedText>Don't have an account? </ThemedText>
          {/* Replace TouchableOpacity link with plain Button */}
          <Link href="/signup" asChild>
             <Button variant="plain" className="py-0 px-1"> {/* Adjust padding as needed */}
               <ThemedText style={{ color: primaryColor }}>Sign up</ThemedText>
             </Button>
          </Link>
        </View>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  keyboardAvoidingContainer: { // Style for the KeyboardAvoidingView
    flex: 1,
    justifyContent: 'center', // Keep content centered vertically
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  // Removed styles.title, styles.subtitle, styles.input, styles.button and styles.buttonText
  footer: {
    flexDirection: 'row',
    alignItems: 'center', // Align items vertically
    justifyContent: 'center',
    marginTop: 24,
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
  },
});
