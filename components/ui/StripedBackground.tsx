import React from 'react';
import { View, StyleSheet, useColorScheme, Dimensions } from 'react-native';
import Svg, { Defs, Pattern, Path, Rect } from 'react-native-svg';
import { useThemeColor } from '@/hooks/useThemeColor'; // Assuming this hook provides theme colors

const StripedBackground = () => {
  const colorScheme = useColorScheme();
  // Increase opacity to make stripes more pronounced
  const stripeColor = colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)';
  const backgroundColor = useThemeColor({}, 'background'); // Get theme background color

  const { width, height } = Dimensions.get('window');
  const patternSize = 20; // Size of the repeating pattern unit
  const strokeWidth = 1; // Width of the stripes

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor }]} pointerEvents="none">
      <Svg height="100%" width="100%">
        <Defs>
          <Pattern
            id="diagonalStripes"
            patternUnits="userSpaceOnUse"
            width={patternSize}
            height={patternSize}
            patternTransform={`rotate(45)`}
          >
            <Path
              d={`M 0,${patternSize / 2} l ${patternSize},0`}
              stroke={stripeColor}
              strokeWidth={strokeWidth}
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#diagonalStripes)" />
      </Svg>
    </View>
  );
};

export default StripedBackground;
