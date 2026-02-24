import React, { forwardRef } from 'react';
import { Pressable, View, PressableProps, StyleProp, ViewStyle, TextProps } from 'react-native';
import clsx from 'clsx';
import { Text } from './Text'; // Import Catalyst Text for consistent styling

// Basic link styles - adjust as needed to match Catalyst web
const linkStyles = {
  base: 'flex-row items-center', // Arrange icon and text
  textBase: 'text-blue-600 dark:text-blue-400', // Typical link color
  pressed: 'opacity-70', // Dim on press
  // Add underline via textClassName if desired
};

export interface LinkProps extends PressableProps {
  className?: string;
  textClassName?: string; // Allow styling the inner Text component
  children: React.ReactNode;
}

const Link = forwardRef<View, LinkProps>(
  (
    {
      className,
      textClassName,
      children,
      disabled,
      style, // Allow passing custom style prop
      onPress, // Expect onPress instead of href
      ...props
    },
    ref
  ) => {
    // Combine classes
    const pressableClasses = clsx(
      linkStyles.base,
      disabled && 'opacity-50', // Standard disabled style
      className
    );

    // Apply pressed state styling using NativeWind variant
    const statefulPressableClasses = clsx(
        pressableClasses,
        'pressed:opacity-70' // Apply pressed style
    );

    // Wrap children in Catalyst Text if it's just a string, otherwise render directly
    // This ensures consistent text styling but allows for complex children like icons + text
    const renderChildren = typeof children === 'string'
      ? <Text className={clsx(linkStyles.textBase, textClassName)}>{children}</Text>
      : children; // Assume children includes styled Text or Icons already

    return (
      <Pressable
        ref={ref}
        className={statefulPressableClasses}
        disabled={disabled}
        style={style}
        onPress={onPress} // Use onPress
        accessibilityRole="link" // Improve accessibility
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        {...props}
      >
        {renderChildren}
      </Pressable>
    );
  }
);

export { Link };
