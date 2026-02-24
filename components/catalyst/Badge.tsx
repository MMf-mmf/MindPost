import React from 'react';
import { View, Text, ViewProps, TextProps } from 'react-native';
import clsx from 'clsx';

// Define Catalyst badge colors translated to NativeWind classes
// Format: [backgroundClass, textClass]
const colors = {
  red: ['bg-red-500/15 dark:bg-red-500/10', 'text-red-700 dark:text-red-400'],
  orange: ['bg-orange-500/15 dark:bg-orange-500/10', 'text-orange-700 dark:text-orange-400'],
  amber: ['bg-amber-400/20 dark:bg-amber-400/10', 'text-amber-700 dark:text-amber-400'],
  yellow: ['bg-yellow-400/20 dark:bg-yellow-400/10', 'text-yellow-700 dark:text-yellow-300'],
  lime: ['bg-lime-400/20 dark:bg-lime-400/10', 'text-lime-700 dark:text-lime-300'],
  green: ['bg-green-500/15 dark:bg-green-500/10', 'text-green-700 dark:text-green-400'],
  emerald: ['bg-emerald-500/15 dark:bg-emerald-500/10', 'text-emerald-700 dark:text-emerald-400'],
  teal: ['bg-teal-500/15 dark:bg-teal-500/10', 'text-teal-700 dark:text-teal-300'],
  cyan: ['bg-cyan-400/20 dark:bg-cyan-400/10', 'text-cyan-700 dark:text-cyan-300'],
  sky: ['bg-sky-500/15 dark:bg-sky-500/10', 'text-sky-700 dark:text-sky-300'],
  blue: ['bg-blue-500/15 dark:bg-blue-500/25', 'text-blue-700 dark:text-blue-400'], // Note dark bg difference
  indigo: ['bg-indigo-500/15 dark:bg-indigo-500/20', 'text-indigo-700 dark:text-indigo-400'],
  violet: ['bg-violet-500/15 dark:bg-violet-500/20', 'text-violet-700 dark:text-violet-400'],
  purple: ['bg-purple-500/15 dark:bg-purple-500/20', 'text-purple-700 dark:text-purple-400'],
  fuchsia: ['bg-fuchsia-400/15 dark:bg-fuchsia-400/10', 'text-fuchsia-700 dark:text-fuchsia-400'],
  pink: ['bg-pink-400/15 dark:bg-pink-400/10', 'text-pink-700 dark:text-pink-400'],
  rose: ['bg-rose-400/15 dark:bg-rose-400/10', 'text-rose-700 dark:text-rose-400'],
  zinc: ['bg-zinc-600/10 dark:bg-white/5', 'text-zinc-700 dark:text-zinc-400'],
};

type BadgeColor = keyof typeof colors;

interface BadgeProps extends ViewProps {
  color?: BadgeColor;
  children: React.ReactNode; // Expecting text content
}

export function Badge({ color = 'zinc', className, children, ...props }: BadgeProps) {
  const colorClasses = colors[color] || colors.zinc;
  const [backgroundClass, textClass] = colorClasses;

  return (
    <View
      className={clsx(
        'inline-flex items-center rounded-md px-1.5 py-0.5', // Base layout and padding
        backgroundClass, // Apply background color class
        className
      )}
      {...props}
    >
      <Text
        className={clsx(
          'text-sm/5 font-medium sm:text-xs/5', // Font styling
          textClass // Apply text color class
        )}
      >
        {children}
      </Text>
    </View>
  );
}

// BadgeButton is omitted as it depends on web-specific Link/Button implementations
