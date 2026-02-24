import { create } from 'zustand';
import {
  BrainDump,
  BrainDumpUpdateData,
  getBrainDumps,
  getBrainDump,
  createBrainDump,
  updateBrainDump,
  deleteBrainDump,
} from '../api/brain-dumps';

interface BrainDumpsState {
  brainDumps: BrainDump[];
  currentBrainDump: BrainDump | null;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;

  // Actions
  fetchBrainDumps: (page?: number, pageSize?: number) => Promise<void>;
  fetchBrainDump: (uuid: string) => Promise<void>;
  createBrainDump: (audioFile: any) => Promise<BrainDump>;
  updateBrainDump: (uuid: string, data: BrainDumpUpdateData) => Promise<BrainDump>;
  deleteBrainDump: (uuid: string) => Promise<void>;
  clearCurrentBrainDump: () => void;
  clearError: () => void;
}

export const useBrainDumpsStore = create<BrainDumpsState>((set, get) => ({
  brainDumps: [],
  currentBrainDump: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  hasNextPage: false,
  hasPreviousPage: false,

  fetchBrainDumps: async (page = 1, pageSize = 20) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getBrainDumps(page, pageSize);
      set({
        brainDumps: response.results,
        totalCount: response.count,
        currentPage: page,
        hasNextPage: !!response.next,
        hasPreviousPage: !!response.previous,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || 'Failed to fetch brain dumps',
        isLoading: false,
      });
    }
  },

  fetchBrainDump: async (uuid) => {
    set({ isLoading: true, error: null });
    try {
      const brainDump = await getBrainDump(uuid);
      set({ currentBrainDump: brainDump, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || `Failed to fetch brain dump ${uuid}`,
        isLoading: false,
      });
    }
  },
  
  createBrainDump: async (audioFile) => {
    set({ isLoading: true, error: null });
    try {
      const newBrainDump = await createBrainDump(audioFile);
      
      // Update the list with the new brain dump
      const { brainDumps } = get();
      set({
        brainDumps: [newBrainDump, ...brainDumps],
        currentBrainDump: newBrainDump,
        isLoading: false,
      });
      
      return newBrainDump;
    } catch (error: any) {
      set({
        error: error.message || 'Failed to create brain dump',
        isLoading: false,
      });
      throw error;
    }
  },
  
  updateBrainDump: async (uuid, data) => {
    set({ isLoading: true, error: null });
    try {
      const updatedBrainDump = await updateBrainDump(uuid, data);
      
      // Update the brain dump in the list
      const { brainDumps } = get();
      const updatedBrainDumps = brainDumps.map((dump) =>
        dump.id === uuid ? updatedBrainDump : dump
      );
      
      set({
        brainDumps: updatedBrainDumps,
        currentBrainDump: updatedBrainDump,
        isLoading: false,
      });
      
      return updatedBrainDump;
    } catch (error: any) {
      set({
        error: error.message || `Failed to update brain dump ${uuid}`,
        isLoading: false,
      });
      throw error;
    }
  },
  
  deleteBrainDump: async (uuid) => {
    set({ isLoading: true, error: null });
    try {
      await deleteBrainDump(uuid);
      
      // Remove the brain dump from the list
      const { brainDumps } = get();
      const updatedBrainDumps = brainDumps.filter((dump) => dump.id !== uuid);
      
      set({
        brainDumps: updatedBrainDumps,
        currentBrainDump: null,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || `Failed to delete brain dump ${uuid}`,
        isLoading: false,
      });
      throw error;
    }
  },
  
  clearCurrentBrainDump: () => {
    set({ currentBrainDump: null });
  },
  
  clearError: () => {
    set({ error: null });
  },
}));
