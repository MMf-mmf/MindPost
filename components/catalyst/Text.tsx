import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import clsx from 'clsx';

// Base Text component (maps to <p>)
export function Text({ className, ...props }: TextProps) {
  return (
    <RNText
      className={clsx(
        'text-base/6 text-zinc-500 sm:text-sm/6 dark:text-zinc-400',
        className
      )}
      {...props}
    />
  );
}

// Strong component (maps to <strong>)
export function Strong({ className, ...props }: TextProps) {
  return (
    <RNText
      className={clsx(
        'font-medium text-zinc-950 dark:text-white',
        className
      )}
      {...props}
    />
  );
}

// Code component (maps to <code>)
// Note: Inline background/border might look different in RN Text vs web.
export function Code({ className, ...props }: TextProps) {
  return (
    <RNText
      className={clsx(
        'font-mono', // Added font-mono for typical code representation
        'text-sm font-medium text-zinc-950 sm:text-[0.8125rem] dark:text-white',
        // Applying background/border directly to Text might not be ideal in RN.
        // Consider wrapping with a View if complex styling is needed.
        // Simplified for now:
        'bg-zinc-950/[2.5%] dark:bg-white/5',
        'px-0.5', // Padding might need adjustment
        className
      )}
      {...props}
    />
  );
}

// TextLink would go here once Link is adapted or if created separately.
