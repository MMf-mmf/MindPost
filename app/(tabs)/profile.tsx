import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Switch, ActivityIndicator, Alert, Pressable } from 'react-native'; // Removed TouchableOpacity, added Pressable
import { router } from 'expo-router';
import { openContentBrowser, openFormBrowser } from '@/lib/utils/browser';
import { ThemedView } from '@/components/ThemedView'; // Keep ThemedView
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useAuth } from '@/lib/hooks/useAuth';
import { getTwitterConnectionStatus, TwitterConnectionStatus, disconnectTwitter, openTwitterSettings } from '@/lib/api/twitter';
import { Heading, Subheading } from '@/components/catalyst/Heading'; // Import Heading
import { Text as CatalystText } from '@/components/catalyst/Text'; // Import Catalyst Text
import { Button } from '@/components/catalyst/Button'; // Import Button

export default function ProfileScreen() {
  const { logout, isLoggedIn, deleteAccount } = useAuth();
  const [twitterStatus, setTwitterStatus] = useState<TwitterConnectionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Keep primaryColor for icons, maybe tintColor for switches?
  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');
  // Background/border colors will be handled by NativeWind classes

  useEffect(() => {
    if (isLoggedIn) {
      fetchTwitterStatus();
    }
  }, [isLoggedIn]);
  
  const fetchTwitterStatus = async () => {
    setIsLoading(true);
    try {
      const status = await getTwitterConnectionStatus();
      setTwitterStatus(status);
    } catch (error) {
      console.error('Error fetching Twitter status:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTwitterAction = async () => {
    if (!twitterStatus?.connected) {
      try {
        await openTwitterSettings();
      } catch (error) {
        Alert.alert(
          'Error',
          'Failed to open settings page. Please try again later.',
          [{ text: 'OK' }]
        );
      }
      return;
    }

    // Handle disconnect
    setIsLoading(true);
    try {
      await disconnectTwitter();
      await fetchTwitterStatus();
      Alert.alert(
        'Success',
        'Twitter account disconnected successfully',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to disconnect Twitter account. Please try again later.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete account. Please try again later.');
            }
          },
        },
      ],
    );
  };

  const handlePrivacyPolicyPress = async () => {
    try {
      await openContentBrowser('https://mindpost.site/privacy-policy/');
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to open Privacy Policy. Please try again later.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleTermsPress = async () => {
    try {
      await openContentBrowser('https://mindpost.site/terms-of-service/');
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to open Terms of Service. Please try again later.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleManageSubscription = async () => {
    try {
      await openFormBrowser('https://mindpost.site/record/settings/');
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to open subscription management. Please try again later.',
        [{ text: 'OK' }]
      );
    }
  };
  
  const renderTwitterSection = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={primaryColor} />
          {/* Use CatalystText */}
          <CatalystText className="ml-2 text-sm">Loading Twitter status...</CatalystText>
        </View>
      );
    }

    if (twitterStatus?.connected && twitterStatus.twitter_username) {
      return (
        <View style={styles.connectedContainer}>
          <View style={styles.twitterInfoContainer}>
            <IconSymbol size={24} name="bird" color="#1DA1F2" />
            <View style={styles.twitterUserInfo}>
               {/* Use CatalystText */}
              <CatalystText className="font-semibold text-zinc-900 dark:text-white">@{twitterStatus.twitter_username}</CatalystText>
              <CatalystText className="text-sm text-green-600 dark:text-green-500">Connected</CatalystText>
            </View>
          </View>
           {/* Use Catalyst Button (outline variant) */}
          <Button
            variant="outline"
            onPress={handleTwitterAction}
            disabled={isLoading}
            className="border-red-600/80 dark:border-red-500/80" // Custom border color for outline
            textClassName="text-red-600 dark:text-red-500" // Custom text color
          >
            Disconnect
          </Button>
        </View>
      );
    }

    return (
      <View style={styles.notConnectedContainer}>
         {/* Use CatalystText */}
        <CatalystText className="text-center mb-4">
          Connect your Twitter account to share your mind posts as tweets.
        </CatalystText>
         {/* Use Catalyst Button */}
        <Button
          variant="solid"
          className="bg-[#1DA1F2] border-[#1DA1F2]/90" // Twitter blue
          onPress={handleTwitterAction}
        >
          {/* Use style prop for margin */}
          <IconSymbol size={20} name="bird" color="#fff" style={{ marginRight: 8 }} />
          Connect Twitter
        </Button>
      </View>
    );
  };
  
  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
         {/* Use Heading */}
        <Heading>Profile</Heading>
      </View>

      {/* Apply Catalyst styling to sections */}
      <View className="p-4 rounded-lg border border-zinc-950/10 dark:border-white/10 bg-white dark:bg-zinc-900 mb-6">
        <Subheading className="mb-4">Social Accounts</Subheading>
        {renderTwitterSection()}
      </View>

      <View className="p-4 rounded-lg border border-zinc-950/10 dark:border-white/10 bg-white dark:bg-zinc-900 mb-6">
        <Subheading className="mb-4">App Settings</Subheading>

        {/* <View style={styles.settingRow}> // Keep commented out
          <View style={styles.settingLabelContainer}>
            <IconSymbol size={20} name="bell.fill" color={primaryColor} />
            <CatalystText className="ml-3 flex-1 text-base text-zinc-900 dark:text-white">Notifications</CatalystText>
          </View>
          <Switch // Keep using RN Switch for now
            value={true} // Example value
            onValueChange={() => {}} // Example handler
            trackColor={{ false: '#767577', true: `${primaryColor}80` }} // Keep existing colors or adjust
            thumbColor={primaryColor} // Keep existing colors or adjust
          />
        </View> */}

        {/* Replace TouchableOpacity rows with Pressable/Button or styled View */}
        <Pressable onPress={handlePrivacyPolicyPress} className="flex-row items-center justify-between py-3 border-b border-zinc-950/5 dark:border-white/5">
          <View style={styles.settingLabelContainer}>
            <IconSymbol size={20} name="hand.raised.fill" color={primaryColor} />
            {/* Use CatalystText */}
            <CatalystText className="ml-3 text-base text-zinc-900 dark:text-white">Privacy Policy</CatalystText>
          </View>
          <IconSymbol size={20} name="chevron.right" color="#999" />
        </Pressable>

        <Pressable onPress={handleTermsPress} className="flex-row items-center justify-between py-3 border-b border-zinc-950/5 dark:border-white/5">
          <View style={styles.settingLabelContainer}>
            <IconSymbol size={20} name="doc.text.fill" color={primaryColor} />
             {/* Use CatalystText */}
            <CatalystText className="ml-3 text-base text-zinc-900 dark:text-white">Terms of Service</CatalystText>
          </View>
          <IconSymbol size={20} name="chevron.right" color="#999" />
        </Pressable>

        <Pressable onPress={handleManageSubscription} className="flex-row items-center justify-between py-3">
          <View style={styles.settingLabelContainer}>
            <IconSymbol size={20} name="creditcard.fill" color={primaryColor} />
            {/* Use CatalystText */}
            <CatalystText className="ml-3 text-base text-zinc-900 dark:text-white">Manage Subscription</CatalystText>
          </View>
          <IconSymbol size={20} name="chevron.right" color="#999" />
        </Pressable>
      </View>

      {/* Replace Logout TouchableOpacity with Catalyst Button */}
      <Button
        variant="outline"
        onPress={handleLogout}
        className="border-red-600/80 dark:border-red-500/80 mb-6" // Custom border color for outline
        textClassName="text-red-600 dark:text-red-500" // Custom text color
      >
        Logout
      </Button>

      <Button
        variant="outline"
        onPress={handleDeleteAccount}
        className="border-red-600/80 dark:border-red-500/80 mb-6" // Custom border color for outline
        textClassName="text-red-600 dark:text-red-500" // Custom text color
      >
        Delete Account
      </Button>

      {/* Use CatalystText for version */}
      <CatalystText className="text-center text-sm">Version 1.0.0</CatalystText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
    paddingTop: 44, // Keep safe area padding
  },
  // Removed section, sectionTitle styles (handled by View/Subheading className)
  loadingContainer: {
    flexDirection: 'row', // Keep layout styles
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  // Removed loadingText style
  connectedContainer: {
    flexDirection: 'row', // Keep layout styles
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  twitterInfoContainer: {
    flexDirection: 'row', // Keep layout styles
    alignItems: 'center',
  },
  twitterUserInfo: { // Keep layout style
    marginLeft: 12,
  },
  // Removed connectedText style
  // Removed disconnectButton style
  notConnectedContainer: { // Keep layout style
    alignItems: 'center',
  },
  // Removed notConnectedText style
  // Removed connectButton, connectButtonText styles
  // Removed settingRow style (handled by Pressable className)
  settingLabelContainer: { // Keep layout style
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Removed settingLabel style
  // Removed logoutButton style
  // Removed versionText style
});
