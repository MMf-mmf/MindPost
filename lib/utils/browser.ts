import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

/**
 * Optimized WebBrowser configuration to fix keyboard overlay issues
 * and provide better user experience for in-app browsing
 */
export const getBrowserOptions = (customOptions?: Partial<WebBrowser.WebBrowserOpenOptions>): WebBrowser.WebBrowserOpenOptions => {
  const defaultOptions: WebBrowser.WebBrowserOpenOptions = {
    // Use full screen presentation for better keyboard handling
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
    
    // App theme colors for consistency
    controlsColor: '#007AFF',
    
    // Disable reader mode to prevent layout issues with forms
    readerMode: false,
    
    // Don't show in recent apps for privacy
    showInRecents: false,
    
    // Platform-specific optimizations
    ...(Platform.OS === 'android' && {
      // Android-specific settings
      toolbarColor: '#007AFF',
      secondaryToolbarColor: '#005bb5',
      enableUrlBarHiding: true,
      showTitle: true,
    }),
  };

  return { ...defaultOptions, ...customOptions };
};

/**
 * Opens a URL in the in-app browser with optimized settings for keyboard handling
 * @param url - The URL to open
 * @param customOptions - Optional custom browser options to override defaults
 */
export const openBrowserWithKeyboardFix = async (
  url: string, 
  customOptions?: Partial<WebBrowser.WebBrowserOpenOptions>
): Promise<WebBrowser.WebBrowserResult> => {
  try {
    const options = getBrowserOptions(customOptions);
    return await WebBrowser.openBrowserAsync(url, options);
  } catch (error) {
    console.error('Error opening browser:', error);
    throw error;
  }
};

/**
 * Specialized browser opener for form-heavy pages (signup, settings, etc.)
 * Uses additional optimizations for pages with input fields
 */
export const openFormBrowser = async (
  url: string,
  customOptions?: Partial<WebBrowser.WebBrowserOpenOptions>
): Promise<WebBrowser.WebBrowserResult> => {
  const formOptimizedOptions = {
    // Force full screen for forms to ensure proper keyboard handling
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
    
    // Disable any features that might interfere with form input
    readerMode: false,
    
    ...customOptions,
  };

  return openBrowserWithKeyboardFix(url, formOptimizedOptions);
};

/**
 * Specialized browser opener for read-only content (privacy policy, terms, etc.)
 * Uses optimizations for content consumption
 */
export const openContentBrowser = async (
  url: string,
  customOptions?: Partial<WebBrowser.WebBrowserOpenOptions>
): Promise<WebBrowser.WebBrowserResult> => {
  const contentOptimizedOptions = {
    // Can use page sheet for content if preferred on iOS
    presentationStyle: Platform.OS === 'ios' 
      ? WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET 
      : WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
    
    // Enable reader mode for better content reading
    readerMode: true,
    
    ...customOptions,
  };

  return openBrowserWithKeyboardFix(url, contentOptimizedOptions);
};
