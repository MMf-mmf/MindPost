import React, { forwardRef } from 'react';
import { TextInput, TextInputProps, View, Platform, StyleSheet } from 'react-native'; // Import StyleSheet
import clsx from 'clsx';

// Define base styles and variants based on the original Catalyst styles
// Approximating the look and feel using NativeWind utilities for TextInput.
// Complex pseudo-elements (before/after) are not directly translatable.

const inputStyles = {
  base: [
    // Basic layout & Sizing
    'relative block w-full rounded-lg border px-[13px] py-[9px] sm:px-[11px] sm:py-[5px]', // Approx calc(var(--spacing...)) values
    // Typography
    'text-base/6 text-zinc-950 placeholder:text-zinc-500 sm:text-sm/6 dark:text-white dark:placeholder:text-zinc-400',
    // Border
    'border-zinc-950/10 dark:border-white/10',
    // Background
    'bg-white dark:bg-white/5', // Simplified background
    // Focus state (using border color change)
    'focus:border-blue-500 focus:dark:border-blue-500', // Simple focus indicator
    // Disabled state
    'disabled:opacity-50 disabled:border-zinc-950/20 disabled:dark:border-white/15 disabled:dark:bg-white/[2.5%]',
  ],
  invalid: [
    // Invalid state
    'border-red-500 dark:border-red-500',
    // Ensure invalid border overrides focus border if both are true (though ideally, invalid state prevents focus styling)
    'focus:border-red-500 focus:dark:border-red-500',
  ],
};

// Define the props for the React Native Input
export interface InputProps extends TextInputProps {
  invalid?: boolean;
  className?: string;
}

const Input = forwardRef<TextInput, InputProps>(
  (
    {
      className,
      invalid = false,
      editable = true, // TextInput uses 'editable' for disabled state
      style, // Allow passing custom style prop
      ...props
    },
    ref
  ) => {

    const isDisabled = editable === false;

    // Combine classes
    const inputClasses = clsx(
      inputStyles.base,
      isDisabled && 'disabled:opacity-50 disabled:border-zinc-950/20 disabled:dark:border-white/15 disabled:dark:bg-white/[2.5%]', // Apply disabled styles conditionally via prop
      invalid && !isDisabled && inputStyles.invalid, // Apply invalid styles if not disabled
      className
    );

    // Combine potentially passed style prop with our fix
    const combinedStyle = StyleSheet.flatten([
      { textAlignVertical: 'center' as const }, // Add 'as const' for correct type inference
      style // Include any styles passed via props
    ]);

    return (
      <TextInput
        ref={ref}
        className={inputClasses}
        editable={editable}
        placeholderTextColor={Platform.select({ // Explicitly set placeholder color for consistency
            ios: clsx(invalid ? 'text-red-400' : 'text-zinc-500 dark:text-zinc-400'),
            android: clsx(invalid ? 'text-red-400' : 'text-zinc-500 dark:text-zinc-400'),
            default: clsx(invalid ? 'text-red-400' : 'text-zinc-500 dark:text-zinc-400'),
        })}
        style={combinedStyle} // Use the combined style
        {...props}
      />
    );
  }
);

export { Input };
