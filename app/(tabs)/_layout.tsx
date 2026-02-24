import { Tabs } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAuthStore } from '@/lib/store/auth-store';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const checkAuthStatus = useAuthStore((state) => state.checkAuthStatus);
  
  // Check authentication status when the app loads
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  return (
    <Tabs
      screenOptions={{
        // Use Catalyst-like colors
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint, // Keep existing tint for now, or switch to a Catalyst blue e.g. '#2563eb'
        tabBarInactiveTintColor: colorScheme === 'dark' ? '#71717a' : '#71717a', // Example: zinc-500
        headerShown: false,
        tabBarButton: HapticTab, // Keep custom tab button if desired
        tabBarBackground: TabBarBackground, // Keep custom background component (now solid)
        // Remove platform-specific style, background is handled by TabBarBackground component
        // tabBarStyle: Platform.select({ ... })
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Record',
          tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="mic.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="recordings"
        options={{
          title: 'Recordings',
          tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="list.bullet" color={color} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="bubble.right.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="posts"
        options={{
          title: 'Posts',
          tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="person.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
