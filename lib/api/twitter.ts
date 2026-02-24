import apiClient, { API_BASE_URL } from './client';
import { openFormBrowser } from '@/lib/utils/browser';

export const TWITTER_SETTINGS_URL = `${API_BASE_URL}/settings/`;

export interface TwitterConnectionStatus {
  twitter_username?: string;
  twitter_name?: string;
  connected_at?: string;
  is_valid?: boolean;
  connected: boolean;
}

/**
 * Get the current Twitter connection status
 */
export const getTwitterConnectionStatus = async (): Promise<TwitterConnectionStatus> => {
  try {
    const response = await apiClient.get<TwitterConnectionStatus>('/api/twitter-connection/status/');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Twitter connection status:', error);
    
    // If there's a specific error from the API, use that
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    
    // If it's a 404, it means the endpoint doesn't exist
    if (error.response?.status === 404) {
      throw new Error('Twitter connection API endpoint not found');
    }
    
    // Default error message
    throw new Error('Failed to fetch Twitter connection status');
  }
};

/**
 * Disconnect the current Twitter connection
 */
export const disconnectTwitter = async (): Promise<void> => {
  try {
    await apiClient.delete('/api/twitter-connection/disconnect/');
  } catch (error: any) {
    console.error('Error disconnecting Twitter:', error);
    
    // If there's a specific error from the API, use that
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    
    // Default error message
    throw new Error('Failed to disconnect Twitter account');
  }
};

/**
 * Open Twitter settings page in browser with optimized keyboard handling
 */
export const openTwitterSettings = async (): Promise<void> => {
  try {
    await openFormBrowser(TWITTER_SETTINGS_URL);
  } catch (error) {
    console.error('Error opening Twitter settings:', error);
    throw new Error('Failed to open Twitter settings');
  }
};
