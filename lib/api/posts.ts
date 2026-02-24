import apiClient, { API_BASE_URL } from './client'; // Import API_BASE_URL

// Interface for image objects returned by the API
export interface PostImage {
  id: string; // UUID of the PostImage object
  image: string; // Relative URL path to the image
  created_at: string;
}

// Interface representing a file selected by the image picker
// Based on expo-image-picker Asset structure
export interface ImageFile {
  uri: string;
  type: string; // e.g., 'image/jpeg'
  name: string; // e.g., 'image.jpg'
  // Optional fields you might get from picker:
  // fileSize?: number;
  // width?: number;
  // height?: number;
}

export interface Post {
  id: string; // Changed from uuid based on user clarification
  content: string;
  created_at: string;
  status: 'draft' | 'posted';
  post_id: string | null;
  post_type: 'twitter';
  brain_dump_uuid: string | null; // Assuming the API returns this for linking
  images: PostImage[]; // Add images array
  detail?: string; // Optional field for backend messages on success/partial success
}

export interface PostListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Post[];
}

export interface CreatePostData {
  content: string;
  brain_dump_uuids: string[];
  post_type: 'twitter';
  status: 'draft' | 'posted';
  media_files?: ImageFile[]; // Add optional media files for creation
}

export interface UpdatePostData {
  content?: string;
  status?: 'draft' | 'posted';
  media_files?: ImageFile[]; // New files to upload
  image_ids?: string[]; // IDs of existing images to keep
}

interface GeneratedPost {
  post_text: string;
  character_count: number;
  topics: string[];
}

export interface GeneratePostResponse {
  posts: GeneratedPost[];
}

/**
 * Get a paginated list of posts
 */
export const getPosts = async (
  page: number = 1,
  pageSize: number = 20
): Promise<PostListResponse> => {
  try {
    const response = await apiClient.get<PostListResponse>('/api/posts/', {
      params: {
        page,
        page_size: pageSize,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error fetching posts:', error);
    throw new Error(error.response?.data?.error || 'Failed to fetch posts');
  }
};

/**
 * Get a single post by UUID
 */
export const getPost = async (uuid: string): Promise<Post> => {
  try {
    const response = await apiClient.get<Post>(`/api/posts/${uuid}/`);
    return response.data;
  } catch (error: any) {
    console.error(`Error fetching post ${uuid}:`, error);
    throw new Error(error.response?.data?.error || 'Failed to fetch post');
  }
};

/**
 * Create a new post
 */
export const createPost = async (data: CreatePostData): Promise<Post> => {
  try {
    let response;
    // Use FormData if media_files are provided
    if (data.media_files && data.media_files.length > 0) {
      const formData = new FormData();

      // Append all standard fields
      formData.append('content', data.content);
      formData.append('post_type', data.post_type);
      formData.append('status', data.status);

      // Append brain_dump_uuids (assuming backend handles array format in FormData)
      // Note: FormData standard doesn't directly support arrays like JSON.
      // Common patterns are appending multiple times or sending JSON stringified.
      // Assuming backend handles multiple appends for 'brain_dump_uuids'. Adjust if needed.
      data.brain_dump_uuids.forEach(uuid => formData.append('brain_dump_uuids', uuid));

      // Append files
      data.media_files.forEach((file) => {
        const fileData = {
          uri: file.uri,
          type: file.type,
          name: file.name,
        };
        formData.append('media_files', fileData as any);
      });

      // Make the request with FormData
      response = await apiClient.post<Post>('/api/posts/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    } else {
      // Make the request with JSON (remove media_files if it somehow exists but is empty)
      const jsonData = { ...data };
      delete jsonData.media_files;
      response = await apiClient.post<Post>('/api/posts/', jsonData);
    }

    // The backend might return 200/201 with a 'detail' message if saving as draft due to publish error
    return response.data;
  } catch (error: any) {
    // Log the original error for debugging
    console.error('API Error in createPost:', error.response?.data || error.message || error); // Log more details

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
    console.error(`User-facing error from createPost: ${errorMessage}`);
    throw new Error(errorMessage);
  }
};

/**
 * Update a post
 */
export const updatePost = async (id: string, data: UpdatePostData): Promise<Post> => { // Changed uuid to id
  try {
    // --- START: Logic to handle FormData ---
    let response;
    // Use FormData if we have new files OR if we are modifying the list of existing images
    if (data.media_files?.length || data.image_ids !== undefined) {
      const formData = new FormData();

      // Append other fields from data (content, status)
      if (data.content !== undefined) {
        formData.append('content', data.content);
      }
      if (data.status !== undefined) {
        formData.append('status', data.status);
      }
      // Note: post_type is required for PUT but not PATCH according to docs,
      // but let's assume we might want to PATCH it too if provided.
      // if (data.post_type) {
      //   formData.append('post_type', data.post_type);
      // }

      // Append files if they exist
      if (data.media_files) {
        data.media_files.forEach((file) => {
          // Construct the object expected by react-native FormData
          const fileData = {
            uri: file.uri,
            type: file.type,
            name: file.name,
          };
          formData.append('media_files', fileData as any); // Cast to any for FormData compatibility
        });
      }
      // Append image IDs to keep (if provided)
      // The backend expects 'image_ids' potentially multiple times or as an array
      if (data.image_ids !== undefined) {
        // If image_ids is an empty array, send an empty value to signal removal of all images
        if (data.image_ids.length === 0) {
           formData.append('image_ids', ''); // Send empty string or handle as backend expects
        } else {
          data.image_ids.forEach((imgId) => {
            formData.append('image_ids', imgId);
          });
        }
      }

      // Make the request with FormData
      response = await apiClient.patch<Post>(`/api/posts/${id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data', // Explicitly set header
        },
      });

    } else {
      // Make the request with JSON (no files or image_ids changes)
      // Ensure media_files and image_ids are not included in JSON payload
      const jsonData = { ...data };
      delete jsonData.media_files;
      delete jsonData.image_ids; // Also remove image_ids if it exists
      response = await apiClient.patch<Post>(`/api/posts/${id}/`, jsonData);
    }
    // --- END: Logic to handle FormData ---

     // The backend might return 200 with a 'detail' message if saving as draft due to publish error
    return response.data;
  } catch (error: any) {
    // Log the original error for debugging
    console.error(`API Error in updatePost (${id}):`, error.response?.data || error.message || error); // Log more details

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
    console.error(`User-facing error from updatePost (${id}): ${errorMessage}`);
    throw new Error(errorMessage);
  }
};

/**
 * Delete a post
 */
export const deletePost = async (id: string): Promise<void> => { // Changed uuid to id
  try {
    await apiClient.delete(`/api/posts/${id}/`);
  } catch (error: any) {
    console.error(`Error deleting post ${id}:`, error);
    throw new Error(error.response?.data?.error || 'Failed to delete post');
  }
};

/**
 * Generate post content from brain dumps
 */
export const generatePostFromBrainDumps = async (
  brainDumpUuids: string[],
  minChars?: number, // Add optional minChars
  maxChars?: number  // Add optional maxChars
): Promise<GeneratePostResponse> => {
  try {
    // Construct payload, including optional char limits
    const payload: { brain_dump_uuids: string[]; min_chars?: number; max_chars?: number } = {
      brain_dump_uuids: brainDumpUuids,
    };
    if (minChars !== undefined) {
      payload.min_chars = minChars;
    }
    if (maxChars !== undefined) {
      payload.max_chars = maxChars;
    }

    const response = await apiClient.post<GeneratePostResponse>('/api/posts/generate_from_dumps/', payload);
    return response.data;
  } catch (error: any) {
    // Log the original error for debugging
    console.error('API Error in generatePostFromBrainDumps:', error.response?.data || error.message || error); // Log more details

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
    console.error(`User-facing error from generatePostFromBrainDumps: ${errorMessage}`);
    throw new Error(errorMessage);
  }
};
