import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import clsx from 'clsx';

// Heading component (approximates h1-h6 styling from Catalyst)
export function Heading({ className, ...props }: TextProps) {
  return (
    <RNText
      // Role can be added for accessibility, though mapping to h1-h6 isn't direct
      // accessibilityRole="header" // Consider adding if appropriate for context
      className={clsx(
        'text-2xl/8 font-semibold text-zinc-950 sm:text-xl/8 dark:text-white',
        className
      )}
      {...props}
    />
  );
}

// Subheading component (approximates h2+ styling from Catalyst)
export function Subheading({ className, ...props }: TextProps) {
  return (
    <RNText
      // accessibilityRole="header" // Consider adding if appropriate for context
      className={clsx(
        'text-base/7 font-semibold text-zinc-950 sm:text-sm/6 dark:text-white',
        className
      )}
      {...props}
    />
  );
}
