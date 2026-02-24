import React from 'react';
import { View, Text, ViewProps, TextProps } from 'react-native';
import clsx from 'clsx';

// Fieldset: A simple container View. Original complex spacing rules are omitted.
export function Fieldset({ className, ...props }: ViewProps) {
  return (
    <View
      className={clsx(className)} // Add specific spacing/styling as needed when using it
      {...props}
    />
  );
}

// FieldGroup: Applies vertical spacing between its direct children.
export function FieldGroup({ className, ...props }: ViewProps) {
  // NativeWind v4 doesn't directly support space-y-* on React Native yet.
  // We might need to manually add margins to children or use a custom utility.
  // For now, just a View. Consider adding mb-8 to each child Field manually.
  // Or, if using a FlatList/ScrollView, manage spacing there.
  return (
    <View
      className={clsx(className)} // Original: 'space-y-8' - needs manual handling in RN
      {...props}
    />
  );
}

// Field: A container for a label, input, description, and error message.
// Original complex spacing rules based on children are omitted.
export function Field({ className, ...props }: ViewProps) {
  return (
    <View
      className={clsx(className)} // Add vertical spacing as needed, e.g., 'mb-4' or 'mb-6'
      {...props}
    />
  );
}

// Label: Styled Text for form labels.
export function Label({ className, ...props }: TextProps) {
  return (
    <Text
      className={clsx(
        'text-base/6 text-zinc-950 select-none font-medium sm:text-sm/6 dark:text-white',
        // Add 'opacity-50' manually if the field is disabled
        className
      )}
      {...props}
    />
  );
}

// Description: Styled Text for help text below inputs.
export function Description({ className, ...props }: TextProps) {
  return (
    <Text
      className={clsx(
        'text-base/6 text-zinc-500 sm:text-sm/6 dark:text-zinc-400',
         // Add 'opacity-50' manually if the field is disabled
        className
      )}
      {...props}
    />
  );
}

// ErrorMessage: Styled Text for validation errors.
export function ErrorMessage({ className, ...props }: TextProps) {
  return (
    <Text
      className={clsx(
        'text-base/6 text-red-600 sm:text-sm/6 dark:text-red-500',
         // Add 'opacity-50' manually if the field is disabled
        className
      )}
      {...props}
    />
  );
}
