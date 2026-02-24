import { Text, type TextProps } from 'react-native';
import { useThemeColor } from '@/hooks/useThemeColor';
import '../app/globals.css';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  
  const getTextClasses = () => {
    switch (type) {
      case 'default':
        return 'text-default leading-default';
      case 'defaultSemiBold':
        return 'text-default leading-default font-semibold';
      case 'title':
        return 'text-title leading-title font-bold';
      case 'subtitle':
        return 'text-subtitle font-bold';
      case 'link':
        return 'text-default leading-link text-link';
      default:
        return 'text-default leading-default';
    }
  };

  return (
    <Text
      className={getTextClasses()}
      style={[{ color }, style]}
      {...rest}
    />
  );
}
