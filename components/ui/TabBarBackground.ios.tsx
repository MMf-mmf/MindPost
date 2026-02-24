import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme'; // Import useColorScheme
import { Colors } from '@/constants/Colors'; // Import Colors if needed for specific theme values

// Replace BlurView with a standard View styled with NativeWind
export default function SolidTabBarBackground() {
  const colorScheme = useColorScheme();
  // Define Catalyst-like background and border colors
  const backgroundColor = colorScheme === 'dark' ? 'bg-zinc-900' : 'bg-white'; // Example Catalyst colors
  const borderTopColor = colorScheme === 'dark' ? 'border-white/10' : 'border-zinc-950/10'; // Example Catalyst border

  return (
    <View
      className={`absolute inset-0 ${backgroundColor} border-t ${borderTopColor}`}
    />
    // Note: StyleSheet.absoluteFill is replaced by `absolute inset-0`
  );
}

export function useBottomTabOverflow() {
  const tabHeight = useBottomTabBarHeight();
  const { bottom } = useSafeAreaInsets();
  return tabHeight - bottom;
}
