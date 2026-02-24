import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  useSharedValue,
  runOnJS, // Keep runOnJS if needed for callbacks within animations
} from 'react-native-reanimated';
// Text is now part of the Button component
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Button } from '@/components/catalyst/Button'; // Import Catalyst Button

interface SaveButtonProps {
  onPress: () => Promise<void>;
  disabled?: boolean;
  isLoading?: boolean;
}

export const SaveButton = ({ onPress, disabled, isLoading }: SaveButtonProps) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const progress = useSharedValue(0);
  
  const handlePress = async () => {
    try {
      // Start loading animation
      scale.value = withSpring(0.95);
      progress.value = withTiming(0.3, { duration: 500 });
      
      // Execute save operation
      await onPress();
      
      // Success animation
      progress.value = withTiming(1, { duration: 300 });
      scale.value = withSequence(
        withSpring(1.1),
        withSpring(1)
      );
      
      // Fade out
      setTimeout(() => {
        opacity.value = withTiming(0);
      }, 500);
      
    } catch (error) {
      // Error animation
      scale.value = withSequence(
        withSpring(1.1),
        withSpring(1)
      );
      progress.value = withTiming(0);
    }
  };
  
  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));
  
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));
  
  return (
    // Keep the Animated.View container for scale/opacity animations
    <Animated.View style={[styles.container, containerStyle]}>
      {/* Replace TouchableOpacity with Catalyst Button */}
      <Button
        variant="solid"
        color="green" // Use a Catalyst color
        onPress={handlePress}
        disabled={disabled || isLoading}
        // Apply button styles via className, remove from StyleSheet
        className="flex-row items-center px-5 py-3 rounded-full" // Approx styles.button
      >
        {/* Keep the progress bar overlay */}
        <Animated.View
          style={[styles.progressBar, progressStyle]}
        />
        {/* Content: Icon + Text or ActivityIndicator */}
        {isLoading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <>
            {/* Adjust icon size/color if needed based on Button styles */}
            {/* Apply margin using style prop */}
            <IconSymbol size={20} name="checkmark" color="#fff" style={{ marginLeft: -4, marginRight: 8 }} />
            {/* Text is now direct children, Button handles styling */}
            Save
          </>
        )}
      </Button>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 25, // Keep container border radius for overflow hidden
  },
  // Removed styles.button, styles.content, styles.text
  progressBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});
