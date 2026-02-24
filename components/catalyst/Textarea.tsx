import React, { forwardRef } from 'react';
import { TextInput, TextInputProps, View, Platform } from 'react-native';
import clsx from 'clsx';

// Define base styles and variants based on the original Catalyst styles
// Adapted from Input.tsx for multiline use.

const textareaStyles = {
  base: [
    // Basic layout & Sizing (adjust padding/minHeight as needed for multiline)
    'relative block w-full rounded-lg border px-[13px] py-[9px] sm:px-[11px] sm:py-[5px]', // Approx calc(var(--spacing...)) values
    'min-h-[40px]', // Ensure a minimum height for multiline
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
    // Ensure invalid border overrides focus border if both are true
    'focus:border-red-500 focus:dark:border-red-500',
  ],
};

// Define the props for the React Native Textarea
export interface TextareaProps extends TextInputProps {
  invalid?: boolean;
  className?: string;
}

const Textarea = forwardRef<TextInput, TextareaProps>(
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
    const textareaClasses = clsx(
      textareaStyles.base,
      isDisabled && 'disabled:opacity-50 disabled:border-zinc-950/20 disabled:dark:border-white/15 disabled:dark:bg-white/[2.5%]', // Apply disabled styles conditionally via prop
      invalid && !isDisabled && textareaStyles.invalid, // Apply invalid styles if not disabled
      className // Allow overriding with className prop
    );

    return (
      <TextInput
        ref={ref}
        className={textareaClasses}
        editable={editable}
        multiline // Ensure multiline is enabled
        placeholderTextColor={Platform.select({ // Explicitly set placeholder color for consistency
            ios: clsx(invalid ? 'text-red-400' : 'text-zinc-500 dark:text-zinc-400'),
            android: clsx(invalid ? 'text-red-400' : 'text-zinc-500 dark:text-zinc-400'),
            default: clsx(invalid ? 'text-red-400' : 'text-zinc-500 dark:text-zinc-400'),
        })}
        style={[
            { textAlignVertical: 'top' }, // Default to top alignment for multiline
            style // Pass through custom style prop
        ]}
        {...props}
      />
    );
  }
);

export { Textarea };
