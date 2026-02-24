import { create } from 'zustand';
import {
  Post,
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  generatePostFromBrainDumps,
  CreatePostData,
  UpdatePostData,
  GeneratePostResponse,
} from '../api/posts';

interface GeneratedPostContent {
  content: string;
  character_count: number;
  topics: string[];
}

interface PostsState {
  posts: Post[];
  currentPost: Post | null;
  generatedPosts: GeneratedPostContent[];
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  
  // Actions
  fetchPosts: (page?: number, pageSize?: number) => Promise<void>;
  fetchPost: (uuid: string) => Promise<void>; // Fetch still uses uuid from route param
  createPost: (data: CreatePostData) => Promise<Post>;
  updatePost: (id: string, data: UpdatePostData) => Promise<Post>; // Update uses post.id and accepts new UpdatePostData
  deletePost: (id: string) => Promise<void>; // Delete uses post.id
  // Add minChars and maxChars to the signature
  generatePostFromBrainDumps: (brainDumpUuids: string[], minChars?: number, maxChars?: number) => Promise<GeneratePostResponse>;
  clearCurrentPost: () => void;
  clearGeneratedPosts: () => void;
  clearError: () => void;
}

export const usePostsStore = create<PostsState>((set, get) => ({
  posts: [],
  currentPost: null,
  generatedPosts: [],
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  hasNextPage: false,
  hasPreviousPage: false,
  
  fetchPosts: async (page = 1, pageSize = 20) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getPosts(page, pageSize);
      
      // If it's page 1, replace posts array. Otherwise, append to existing posts
      const { posts: existingPosts } = get();
      const updatedPosts = page === 1 
        ? response.results 
        : [...existingPosts, ...response.results];
      
      set({
        posts: updatedPosts,
        totalCount: response.count,
        currentPage: page,
        hasNextPage: !!response.next,
        hasPreviousPage: !!response.previous,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || 'Failed to fetch posts',
        isLoading: false,
      });
    }
  },
  
  fetchPost: async (uuid) => {
    set({ isLoading: true, error: null });
    try {
      const post = await getPost(uuid);
      set({ currentPost: post, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || `Failed to fetch post ${uuid}`,
        isLoading: false,
      });
    }
  },
  
  createPost: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const newPost = await createPost(data);
      
      // Update the list with the new post
      const { posts } = get();
      set({
        posts: [newPost, ...posts],
        currentPost: newPost,
        isLoading: false,
      });
      
      return newPost;
    } catch (error: any) {
      set({
        error: error.message || 'Failed to create post',
        isLoading: false,
      });
      throw error;
    }
  },
  
  updatePost: async (id, data) => { // Changed uuid to id
    set({ isLoading: true, error: null });
    try {
      // Pass the potentially modified data (with media_files) to the API layer
      const updatedPost = await updatePost(id, data); 
      
      // Update the post in the list using id
      const { posts } = get();
      const updatedPosts = posts.map((post) =>
        post.id === id ? updatedPost : post // Comparison uses id
      );
      
      set({
        posts: updatedPosts,
        currentPost: updatedPost,
        isLoading: false,
      });
      
      return updatedPost;
    } catch (error: any) {
      set({
        error: error.message || `Failed to update post ${id}`, // Use id in error message
        isLoading: false,
      });
      throw error;
    }
  },
  
  deletePost: async (id) => { // Changed uuid to id
    set({ isLoading: true, error: null });
    try {
      await deletePost(id); // Use id
      
      // Remove the post from the list using id
      const { posts } = get();
      const updatedPosts = posts.filter((post) => post.id !== id); // Comparison uses id
      
      set({
        posts: updatedPosts,
        currentPost: null,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || `Failed to delete post ${id}`, // Use id in error message
        isLoading: false,
      });
      throw error;
    }
  },
  
  // Update implementation to accept and pass min/max chars
  generatePostFromBrainDumps: async (brainDumpUuids, minChars, maxChars) => {
    set({ isLoading: true, error: null, generatedPosts: [] }); // Reset state
    try {
      // Pass args to the API function
      const response = await generatePostFromBrainDumps(brainDumpUuids, minChars, maxChars);

      if (!response.posts || response.posts.length === 0) {
        throw new Error('No posts were generated');
      }
      
      set({
        generatedPosts: response.posts.map(post => ({
          content: post.post_text,
          character_count: post.character_count,
          topics: post.topics
        })),
        isLoading: false,
        error: null,
      });
      return response;
    } catch (error: any) {
      set({
        error: error.message || 'Failed to generate post from brain dumps',
        isLoading: false,
        generatedPosts: [],
      });
      throw error;
    }
  },
  
  clearCurrentPost: () => {
    set({ currentPost: null });
  },
  
  clearGeneratedPosts: () => {
    set({ generatedPosts: [] });
  },
  
  clearError: () => {
    set({ error: null });
  },
}));
