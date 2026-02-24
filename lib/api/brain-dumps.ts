import apiClient from './client';

export interface BrainDump {
  uuid: string;
  id: string; // For compatibility with both uuid and id properties
  created_at: string;
  transcription: string;
  edited: boolean;
  recording: string; // URL to the audio file in Google Cloud Storage
}

export interface BrainDumpListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: BrainDump[];
}

/**
 * Get a paginated list of brain dumps
 */
export const getBrainDumps = async (
  page: number = 1,
  pageSize: number = 20
): Promise<BrainDumpListResponse> => {
  try {
    const response = await apiClient.get<BrainDumpListResponse>('/api/brain-dumps/', {
      params: {
        page,
        page_size: pageSize,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error fetching brain dumps:', error);
    throw new Error(error.response?.data?.error || 'Failed to fetch brain dumps');
  }
};

/**
 * Get a single brain dump by UUID
 */
export const getBrainDump = async (uuid: string): Promise<BrainDump> => {
  try {
    const response = await apiClient.get<BrainDump>(`/api/brain-dumps/${uuid}/`);
    return response.data;
  } catch (error: any) {
    console.error(`Error fetching brain dump ${uuid}:`, error);
    throw new Error(error.response?.data?.error || 'Failed to fetch brain dump');
  }
};

/**
 * Create a new brain dump with audio file
 */
export const createBrainDump = async (audioFile: any): Promise<BrainDump> => {
  try {
    // Create form data for multipart/form-data request
    const formData = new FormData();
    formData.append('audio_file', audioFile);

    const response = await apiClient.post<BrainDump>('/api/brain-dumps/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error: any) {
    // Log the original error for debugging
    console.error('API Error in createBrainDump:', error.response?.data || error.message || error); // Log more details

    let errorMessage = 'An unexpected error occurred.'; // Default message

    if (error.response) {
      // Specifically handle 403 Forbidden errors from the backend
      if (error.response.status === 403 && error.response.data?.detail) {
        errorMessage = error.response.data.detail; // Use the specific message from backend
      }
      // Handle other backend errors that might have a 'detail' or 'error' field
      else if (error.response.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response.data?.error) {
        errorMessage = error.response.data.error;
      } else {
        // Fallback for other HTTP errors without specific messages
        errorMessage = `Request failed: ${error.response.statusText || 'Server error'} (Status ${error.response.status})`;
      }
    } else if (error.request) {
      // Handle network errors (no response received)
      errorMessage = 'Network error: Could not connect to the server. Please check your connection.';
    } else if (error.message) {
      // Handle errors during request setup or other issues
      errorMessage = error.message;
    }

    // Consider logging the final user-facing error message as well
    console.error(`User-facing error from createBrainDump: ${errorMessage}`);
    throw new Error(errorMessage);
  }
};

/**
 * Update a brain dump
 */
export interface BrainDumpUpdateData {
  transcription?: string;
}

export const updateBrainDump = async (
  uuid: string,
  data: BrainDumpUpdateData
): Promise<BrainDump> => {
  try {
    const response = await apiClient.patch<BrainDump>(`/api/brain-dumps/${uuid}/`, data);
    return response.data;
  } catch (error: any) {
    console.error(`Error updating brain dump ${uuid}:`, error);
    throw new Error(error.response?.data?.error || 'Failed to update brain dump');
  }
};

/**
 * Delete a brain dump
 */
export const deleteBrainDump = async (uuid: string): Promise<void> => {
  try {
    await apiClient.delete(`/api/brain-dumps/${uuid}/`);
  } catch (error: any) {
    console.error(`Error deleting brain dump ${uuid}:`, error);
    throw new Error(error.response?.data?.error || 'Failed to delete brain dump');
  }
};

/**
 * Chat with brain dumps using RAG
 */
export interface ChatResponse {
  response: string;
  error?: string;
}

export const chatWithBrainDumps = async (message: string): Promise<ChatResponse> => {
  try {
    const response = await apiClient.post<ChatResponse>('/api/brain-dumps/chat/', {
      message,
    });
    return response.data;
  } catch (error: any) {
    // Log the original error for debugging
    console.error('API Error in chatWithBrainDumps:', error.response?.data || error.message || error); // Log more details

    let errorMessage = 'An unexpected error occurred.'; // Default message

    if (error.response) {
      // Specifically handle 403 Forbidden errors from the backend
      if (error.response.status === 403 && error.response.data?.detail) {
        errorMessage = error.response.data.detail; // Use the specific message from backend
      }
      // Handle other backend errors that might have a 'detail' or 'error' field
      else if (error.response.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response.data?.error) {
        errorMessage = error.response.data.error;
      } else {
        // Fallback for other HTTP errors without specific messages
        errorMessage = `Request failed: ${error.response.statusText || 'Server error'} (Status ${error.response.status})`;
      }
    } else if (error.request) {
      // Handle network errors (no response received)
      errorMessage = 'Network error: Could not connect to the server. Please check your connection.';
    } else if (error.message) {
      // Handle errors during request setup or other issues
      errorMessage = error.message;
    }

    // Consider logging the final user-facing error message as well
    console.error(`User-facing error from chatWithBrainDumps: ${errorMessage}`);
    throw new Error(errorMessage);
  }
};
