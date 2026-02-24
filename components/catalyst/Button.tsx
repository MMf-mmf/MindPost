import React, { forwardRef } from 'react';
import { Pressable, Text, View, PressableProps, StyleProp, ViewStyle, TextStyle, PressableStateCallbackType } from 'react-native';
import clsx from 'clsx';

// Define base styles and variants based on the original Catalyst styles
// Note: Direct translation of complex CSS like pseudo-elements (before/after) and some specific data attributes isn't possible.
// We'll approximate the look and feel using NativeWind utilities and React Native capabilities.
// CSS variables are not directly used here; we map them to Tailwind classes.

const buttonStyles = {
  base: 'relative justify-center items-center border rounded-lg flex-row mx-1',  // Added mx-1 for horizontal margin
  sizing: 'px-3.5 py-2.5 sm:px-3 sm:py-1.5', // Adjusted padding slightly for typical mobile usage
  textBase: 'text-base/6 font-semibold sm:text-sm/6',
  focus: 'focus:outline-2 focus:outline-offset-2 focus:outline-blue-500', // Focus might behave differently on native
  disabled: 'opacity-50',
  // Icon styling will be applied directly to the icon component if passed
};

const variantStyles = {
  solid: {
    base: 'border-transparent',
    // Color mapping (simplified, add more as needed)
    'dark/zinc': 'bg-zinc-900 border-zinc-950/90',
    light: 'bg-white border-zinc-950/10',
    zinc: 'bg-zinc-600 border-zinc-700/90',
    indigo: 'bg-indigo-500 border-indigo-600/90',
    red: 'bg-red-600 border-red-700/90',
    green: 'bg-green-600 border-green-700/90',
    blue: 'bg-blue-600 border-blue-700/90',
    // Add other colors...
  },
  outline: {
    base: 'border-zinc-950/10 bg-transparent dark:border-white/15',
    // Hover/Active state approximation using `pressed`
    pressed: 'bg-zinc-950/[2.5%] dark:bg-white/5',
  },
  plain: {
    base: 'border-transparent',
    pressed: 'bg-zinc-950/5 dark:bg-white/10',
  },
};

const textStyles = {
  solid: {
    base: 'text-white', // Set default text color to white for all solid buttons
    'dark/zinc': 'text-white',
    light: 'text-white', // Changed to white from text-zinc-950
    zinc: 'text-white',
    indigo: 'text-white',
    red: 'text-white',
    green: 'text-white',
    blue: 'text-white',
     // Add other colors...
  },
  outline: {
    base: 'text-zinc-950 dark:text-white',
  },
  plain: {
    base: 'text-zinc-950 dark:text-white',
  },
};

// Define the props for the React Native Button
type ButtonVariant = 'solid' | 'outline' | 'plain';
type ButtonColor = keyof typeof variantStyles.solid | keyof typeof textStyles.solid; // Adjust as more colors are added

export interface ButtonProps extends PressableProps {
  variant?: ButtonVariant;
  color?: ButtonColor; // Only applicable for solid variant for now
  className?: string;
  textClassName?: string;
  children: React.ReactNode;
  // Add icon prop if needed later
  // icon?: React.ReactNode;
  // iconPosition?: 'left' | 'right';
}

const Button = forwardRef<View, ButtonProps>(
  (
    {
      variant = 'solid',
      color = 'dark/zinc',
      className,
      textClassName,
      children,
      disabled,
      style, // Allow passing custom style prop
      ...props
    },
    ref
  ) => {
    const isSolid = variant === 'solid';
    const isOutline = variant === 'outline';
    const isPlain = variant === 'plain';

    // Determine base variant styles
    let variantStyle = '';
    if (isSolid) variantStyle = variantStyles.solid.base;
    if (isOutline) variantStyle = variantStyles.outline.base;
    if (isPlain) variantStyle = variantStyles.plain.base;

    // Determine color-specific styles (primarily for solid)
    let colorStyle = '';
    if (isSolid && color && variantStyles.solid[color as keyof typeof variantStyles.solid]) {
      colorStyle = variantStyles.solid[color as keyof typeof variantStyles.solid];
    }

    // Determine text color styles
    let textColorStyle = '';
    if (isSolid) {
      // For solid buttons, always use white text
      textColorStyle = 'text-white';
    } else if (isOutline) {
      textColorStyle = textStyles.outline.base;
    } else if (isPlain) {
      textColorStyle = textStyles.plain.base;
    }

    // Combine classes
    const pressableClasses = clsx(
      buttonStyles.base,
      buttonStyles.sizing,
      variantStyle,
      colorStyle,
      disabled && buttonStyles.disabled,
      className // Allow overriding with className prop
    );

    const textClasses = clsx(
        buttonStyles.textBase,
        textColorStyle,
        textClassName
    );

    return (
      <Pressable
        ref={ref}
        className={clsx(
            pressableClasses,
            // Apply pressed styles directly using NativeWind variants
            isOutline && 'pressed:bg-zinc-950/[2.5%] dark:pressed:bg-white/5',
            isPlain && 'pressed:bg-zinc-950/5 dark:pressed:bg-white/10'
        )}
        disabled={disabled}
        style={style} // Pass through the original style prop
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        {...props}
      >
        {typeof children === 'string' ? (
          // If children is just a string, render it directly in the Text component
          <Text className={textClasses}>
            {children}
          </Text>
        ) : (
          // Otherwise, pass the children through (they might contain their own Text elements)
          // Wrap non-string children in a Text component as well to prevent rendering raw text
          // This assumes children are intended to be text-like (e.g., text + icons)
          <Text className={textClasses}>{children}</Text>
        )}
      </Pressable>
    );
  }
);

export { Button };
