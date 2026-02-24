import React, { useEffect } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

interface AnimatedEllipsisProps {
  style?: any;
  dotColor?: string;
}

export const AnimatedEllipsis = ({ style, dotColor = '#007AFF' }: AnimatedEllipsisProps) => {
  const animations = [
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ];

  useEffect(() => {
    const createAnimation = (index: number) => {
      return Animated.sequence([
        Animated.delay(index * 200),
        Animated.loop(
          Animated.sequence([
            Animated.timing(animations[index], {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(animations[index], {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ])
        ),
      ]);
    };

    const animationArray = animations.map((_, index) => createAnimation(index));
    Animated.parallel(animationArray).start();

    return () => {
      animationArray.forEach(anim => anim.stop());
    };
  }, []);

  return (
    <View style={[styles.container, style]}>
      {animations.map((animation, index) => (
        <Animated.View
          key={index}
          style={[
            styles.dot,
            { backgroundColor: dotColor },
            {
              opacity: animation,
              transform: [
                {
                  translateY: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -4],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 2,
  },
});
