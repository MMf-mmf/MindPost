import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  useAnimatedReaction,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const NUM_BARS = 30;
const BAR_WIDTH = 3;
const BAR_SPACING = 4;
const MIN_BAR_HEIGHT = 2;
const MAX_BAR_HEIGHT = 60;

interface AudioWaveformProps {
  isRecording: boolean;
  primaryColor: string;
  audioLevel: number;
}

export const AudioWaveform = ({ isRecording, primaryColor, audioLevel }: AudioWaveformProps) => {
  const containerWidth = Dimensions.get('window').width - 32; // 16px padding on each side
  const bars = useRef(Array.from({ length: NUM_BARS })).current;
  
  // Create shared values for bar heights
  const barHeights = bars.map(() => useSharedValue(MIN_BAR_HEIGHT));
  
  // Create a smoothed audio level for natural animation
  const smoothedLevel = useSharedValue(0);
  
  // Add opacity and height animations
  const containerOpacity = useSharedValue(0);
  const containerHeight = useSharedValue(0);

  useEffect(() => {
    // Animate height first, then opacity
    if (isRecording) {
      containerHeight.value = withSpring(100, {
        damping: 15,
        stiffness: 90,
      });
      containerOpacity.value = withSpring(1, {
        damping: 15,
        stiffness: 90,
      });
    } else {
      containerOpacity.value = withTiming(0, {
        duration: 200,
      });
      containerHeight.value = withTiming(0, {
        duration: 200,
      });
    }

    if (isRecording) {
      // Update smoothed level with spring animation for natural movement
      smoothedLevel.value = withSpring(audioLevel, {
        damping: 12,
        stiffness: 100,
        mass: 0.5,
      });

      // Animate bars based on audio level with phase offset for wave effect
      barHeights.forEach((height, index) => {
        const phase = (index / NUM_BARS) * Math.PI * 2;
        const wave = Math.sin(phase + Date.now() / 300) * 0.3; // Dynamic wave pattern
        const baseMultiplier = 0.3 + Math.abs(Math.sin((index / NUM_BARS) * Math.PI));
        const targetHeight = MIN_BAR_HEIGHT + (smoothedLevel.value * MAX_BAR_HEIGHT * (baseMultiplier + wave));
        
        height.value = withSpring(targetHeight, {
          damping: 15,
          stiffness: 120,
          mass: 0.6,
          velocity: 0.5,
        });
      });
    } else {
      // Gracefully reset bars when not recording
      smoothedLevel.value = withSpring(0, {
        damping: 15,
        stiffness: 80,
      });
      
      barHeights.forEach((height) => {
        height.value = withTiming(MIN_BAR_HEIGHT, {
          duration: 300,
        });
      });
    }

    // Create continuous animation loop for wave effect
    if (isRecording) {
      const interval = setInterval(() => {
        barHeights.forEach((height, index) => {
          const phase = (index / NUM_BARS) * Math.PI * 2;
          const wave = Math.sin(phase + Date.now() / 300) * 0.3;
          const baseMultiplier = 0.3 + Math.abs(Math.sin((index / NUM_BARS) * Math.PI));
          const targetHeight = MIN_BAR_HEIGHT + (smoothedLevel.value * MAX_BAR_HEIGHT * (baseMultiplier + wave));
          
          height.value = withSpring(targetHeight, {
            damping: 15,
            stiffness: 120,
            mass: 0.6,
          });
        });
      }, 50);

      return () => clearInterval(interval);
    }
  }, [isRecording, audioLevel]);
  
  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    height: containerHeight.value,
    marginBottom: withSpring(containerHeight.value ? 16 : 0, {
      damping: 15,
      stiffness: 90,
    }),
    transform: [
      { scale: containerHeight.value / 100 || 0.01 }, // Prevent zero scale
    ],
  }), []);

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <LinearGradient
        colors={[`${primaryColor}40`, `${primaryColor}80`]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.barsContainer}>
          {bars.map((_, index) => {
            const animatedStyle = useAnimatedStyle(() => ({
              height: barHeights[index].value,
              opacity: isRecording ? 1 : 0.5,
            }));
            
            return (
              <Animated.View
                key={index}
                style={[
                  styles.bar,
                  { backgroundColor: primaryColor },
                  animatedStyle,
                ]}
              />
            );
          })}
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 12,
    position: 'absolute',
    left: 0,
    right: 0,
    opacity: 0, // Start hidden
  },
  gradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  bar: {
    width: BAR_WIDTH,
    marginHorizontal: BAR_SPACING / 2,
    borderRadius: BAR_WIDTH / 2,
  },
});
